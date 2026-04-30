import argparse
import json
import logging
from pathlib import Path

from models.incident import Incident, IncidentIterator, batch_incidents, create_incident_from_record
from models.report import ReportGenerator
from services import azure_boards, jira, servicenow
from utils.helpers import build_jira_payloads, count_by_team, get_critical_incidents


def load_incidents(file_path):
    with open(file_path, "r", encoding="utf-8") as file:
        records = json.load(file)

    Incident.validate_json_schema(records)

    incidents = []
    for record in records:
        incident = create_incident_from_record(record)
        incident.classify()
        incidents.append(incident)

    return incidents


def create_tickets(incidents):
    for batch in batch_incidents(incidents, 3):
        for incident in batch:
            incident.ticket_ids["snow"] = servicenow.create_ticket(incident)
            incident.ticket_ids["jira"] = jira.create_ticket(incident)
            incident.ticket_ids["azure"] = azure_boards.create_ticket(incident)


def parse_args():
    parser = argparse.ArgumentParser(description="IT Incident Auto-Triage and Tracker")
    parser.add_argument("--severity", choices=["critical", "high", "medium", "low"])
    return parser.parse_args()


def main():
    logging.basicConfig(level=logging.INFO, format="%(levelname)s:%(message)s")

    args = parse_args()
    project_dir = Path(__file__).resolve().parent
    data_file = project_dir / "data" / "incidents.json"
    output_dir = project_dir / "output"
    output_dir.mkdir(exist_ok=True)

    incidents = load_incidents(data_file)
    incidents.sort()

    selected_incidents = list(IncidentIterator(incidents, args.severity))
    create_tickets(selected_incidents)

    report = ReportGenerator(selected_incidents)
    html_path = report.generate_html(output_dir / "report.html")
    json_path = report.export_json(output_dir / "report.json")

    critical_incidents = get_critical_incidents(selected_incidents)
    payloads = build_jira_payloads(selected_incidents)
    team_counts = count_by_team(selected_incidents)
    total_selected = sum(1 for incident in selected_incidents)

    print("Incidents loaded:", len(incidents))
    print("Incidents processed:", total_selected)
    print("Critical incidents processed:", len(critical_incidents))
    print("Jira payloads built:", len(payloads))
    print("Incidents by team:", team_counts)
    print("HTML report:", html_path)
    print("JSON report:", json_path)


if __name__ == "__main__":
    main()

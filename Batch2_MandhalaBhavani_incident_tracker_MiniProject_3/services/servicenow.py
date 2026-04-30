import json

import config
from utils.decorators import log_call, retry


def get_urgency(severity):
    if severity in ["critical", "high"]:
        return "1"
    if severity == "medium":
        return "2"
    return "3"


def get_ticket_number(incident):
    digits = "".join(filter(str.isdigit, incident.id))
    if digits:
        return digits.zfill(3)
    return incident.id


@log_call
@retry(times=3)
def create_ticket(incident):
    payload = {
        "short_description": incident.title,
        "description": incident.description,
        "urgency": get_urgency(incident.severity),
        "category": incident.incident_type,
        "assignment_group": incident.assigned_team,
    }

    if config.MOCK_API:
        print("ServiceNow payload:")
        print(json.dumps(payload, indent=2))
        return f"MOCK-SNOW-{get_ticket_number(incident)}"

    import requests

    response = requests.post(
        config.SERVICENOW_BASE_URL,
        json=payload,
        auth=(config.SERVICENOW_USERNAME, config.SERVICENOW_PASSWORD),
        timeout=30,
    )
    response.raise_for_status()
    return response.json()["result"]["sys_id"]


@log_call
@retry(times=3)
def update_status(ticket_id, status):
    payload = {
        "state": status,
    }

    if config.MOCK_API:
        print("ServiceNow update payload:")
        print(json.dumps(payload, indent=2))
        return ticket_id

    import requests

    response = requests.patch(
        f"{config.SERVICENOW_BASE_URL}/{ticket_id}",
        json=payload,
        auth=(config.SERVICENOW_USERNAME, config.SERVICENOW_PASSWORD),
        timeout=30,
    )
    response.raise_for_status()
    return response.json()["result"]["sys_id"]

import base64
import json

import config
from utils.decorators import log_call, retry


def get_priority(severity):
    if severity == "critical":
        return "Highest"
    if severity == "high":
        return "High"
    if severity == "medium":
        return "Medium"
    return "Low"


def get_ticket_number(incident):
    digits = "".join(filter(str.isdigit, incident.id))
    if digits:
        return digits.zfill(3)
    return incident.id


def get_auth_header():
    token = base64.b64encode(f"{config.JIRA_EMAIL}:{config.JIRA_API_TOKEN}".encode("utf-8")).decode("utf-8")
    return {"Authorization": f"Bearer {token}"}


@log_call
@retry(times=3)
def create_ticket(incident):
    payload = {
        "fields": {
            "summary": incident.title,
            "description": incident.description,
            "issuetype": {
                "name": "Bug",
            },
            "priority": {
                "name": get_priority(incident.severity),
            },
            "project": {
                "key": config.JIRA_PROJECT_KEY,
            },
            "labels": [incident.incident_type, incident.severity],
        }
    }

    if config.MOCK_API:
        print("Jira payload:")
        print(json.dumps(payload, indent=2))
        return f"MOCK-JIRA-{get_ticket_number(incident)}"

    import requests

    headers = get_auth_header()
    response = requests.post(config.JIRA_BASE_URL, json=payload, headers=headers, timeout=30)
    response.raise_for_status()
    return response.json()["key"]


@log_call
@retry(times=3)
def update_issue(ticket_id, priority_name, status_name):
    payload = {
        "fields": {
            "priority": {
                "name": priority_name,
            },
        },
        "transition": {
            "name": status_name,
        },
    }

    if config.MOCK_API:
        print("Jira update payload:")
        print(json.dumps(payload, indent=2))
        return ticket_id

    import requests

    headers = get_auth_header()
    response = requests.put(f"{config.JIRA_BASE_URL}/{ticket_id}", json=payload, headers=headers, timeout=30)
    response.raise_for_status()
    return ticket_id

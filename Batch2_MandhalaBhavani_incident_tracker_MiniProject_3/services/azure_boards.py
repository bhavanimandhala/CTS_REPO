import base64
import json

import config
from utils.decorators import log_call, retry


def get_priority(severity):
    if severity == "critical":
        return 1
    if severity == "high":
        return 2
    if severity == "medium":
        return 3
    return 4


def get_ticket_number(incident):
    digits = "".join(filter(str.isdigit, incident.id))
    if digits:
        return int(digits)
    return 1


def get_auth_header():
    token = base64.b64encode(f":{config.AZURE_PAT}".encode("utf-8")).decode("utf-8")
    return {
        "Authorization": f"Basic {token}",
        "Content-Type": "application/json-patch+json",
    }


@log_call
@retry(times=3)
def create_ticket(incident):
    assigned_to = config.AZURE_ASSIGNED_TO or incident.assigned_team
    payload = [
        {
            "op": "add",
            "path": "/fields/System.Title",
            "value": incident.title,
        },
        {
            "op": "add",
            "path": "/fields/Microsoft.VSTS.Common.Priority",
            "value": get_priority(incident.severity),
        },
        {
            "op": "add",
            "path": "/fields/System.AssignedTo",
            "value": assigned_to,
        },
    ]

    if config.MOCK_API:
        print("Azure Boards payload:")
        print(json.dumps(payload, indent=2))
        return f"MOCK-AZURE-{get_ticket_number(incident):03d}"

    import requests

    headers = get_auth_header()
    response = requests.post(config.AZURE_BASE_URL, json=payload, headers=headers, timeout=30)
    response.raise_for_status()
    return response.json()["id"]

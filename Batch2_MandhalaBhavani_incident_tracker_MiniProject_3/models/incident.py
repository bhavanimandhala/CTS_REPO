import re
from datetime import datetime

from utils.classifier import detect_severity, detect_type

SEVERITY_ORDER = {
    "critical": 0,
    "high": 1,
    "medium": 2,
    "low": 3,
}


class Incident:
    def __init__(self, id, title, description, reported_by, timestamp, assigned_team):
        self.id = id
        self.title = title
        self.description = description
        self.reported_by = reported_by
        self.timestamp = datetime.fromisoformat(timestamp.replace("Z", "+00:00"))
        self.assigned_team = assigned_team
        self._severity = None
        self.ticket_ids = {}

    def classify(self):
        raise NotImplementedError("Subclasses must implement classify()")

    @property
    def severity(self):
        return self._severity

    @property
    def incident_type(self):
        return self.__class__.__name__

    def combined_text(self):
        return f"{self.title} {self.description}"

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "reported_by": self.reported_by,
            "timestamp": self.timestamp.isoformat(),
            "assigned_team": self.assigned_team,
            "severity": self.severity,
            "type": self.incident_type,
            "ticket_ids": self.ticket_ids,
        }

    def __str__(self):
        return f"{self.id} - {self.title} - {self.severity}"

    def __repr__(self):
        return f"{self.incident_type}(id={self.id!r}, severity={self.severity!r})"

    def __lt__(self, other):
        return SEVERITY_ORDER.get(self.severity, 4) < SEVERITY_ORDER.get(other.severity, 4)

    @staticmethod
    def validate_json_schema(records):
        required_fields = ["id", "title", "description", "reported_by", "timestamp", "assigned_team"]

        if not isinstance(records, list):
            raise ValueError("Incident input must be a list")

        for index, record in enumerate(records, 1):
            if not isinstance(record, dict):
                raise ValueError(f"Incident record {index} must be an object")

            for field in required_fields:
                if field not in record:
                    raise ValueError(f"Incident record {index} is missing {field}")
                if not isinstance(record[field], str):
                    raise ValueError(f"Incident record {index} field {field} must be a string")

            datetime.fromisoformat(record["timestamp"].replace("Z", "+00:00"))


class NetworkIncident(Incident):
    def __init__(self, id, title, description, reported_by, timestamp, assigned_team, affected_host="", protocol=""):
        super().__init__(id, title, description, reported_by, timestamp, assigned_team)
        self.affected_host = affected_host
        self.protocol = protocol

    def classify(self):
        text = self.combined_text()
        host_match = re.search(r"\b\d{1,3}(?:\.\d{1,3}){3}\b|[a-zA-Z0-9-]+(?:-db|-app|-sw|-fw)-?\d*", text)
        protocol_match = re.search(r"\b(TCP|UDP|ICMP)\b", text, re.IGNORECASE)

        if host_match:
            self.affected_host = host_match.group(0)

        if protocol_match:
            self.protocol = protocol_match.group(1).upper()

        self._severity = detect_severity(text)
        return self._severity

    def escalate(self):
        return f"Paging on-call network team for {self.id}"

    def to_dict(self):
        data = super().to_dict()
        data["affected_host"] = self.affected_host
        data["protocol"] = self.protocol
        return data


class AppIncident(Incident):
    def __init__(self, id, title, description, reported_by, timestamp, assigned_team, app_name="", error_code=""):
        super().__init__(id, title, description, reported_by, timestamp, assigned_team)
        self.app_name = app_name
        self.error_code = error_code

    def classify(self):
        text = self.combined_text()
        app_match = re.search(r"\b([A-Za-z]+)\s+(service|app|api|gateway|job)\b", text, re.IGNORECASE)
        error_match = re.search(r"\b(?:HTTP[- ]?\d{3}|[A-Z]+-\d+|[A-Za-z]+Exception|error code)\b", text, re.IGNORECASE)

        if app_match:
            self.app_name = app_match.group(0)

        if error_match:
            self.error_code = error_match.group(0)

        self._severity = detect_severity(text)
        return self._severity

    def get_stack_trace(self):
        text = self.description.strip()
        if "stack trace" in text.lower():
            return text
        return f"No stack trace available for {self.id}"

    def to_dict(self):
        data = super().to_dict()
        data["app_name"] = self.app_name
        data["error_code"] = self.error_code
        return data


class SecurityIncident(Incident):
    def __init__(self, id, title, description, reported_by, timestamp, assigned_team, threat_type="", source_ip=""):
        super().__init__(id, title, description, reported_by, timestamp, assigned_team)
        self.threat_type = threat_type
        self.source_ip = source_ip

    def classify(self):
        text = self.combined_text()
        threat_match = re.search(r"\b(breach|ransomware|brute-force|malware|phishing|unauthorized)\b", text, re.IGNORECASE)
        ip_match = re.search(r"\b\d{1,3}(?:\.\d{1,3}){3}\b", text)

        if threat_match:
            self.threat_type = threat_match.group(1).lower()

        if ip_match:
            self.source_ip = ip_match.group(0)

        self._severity = detect_severity(text)
        return self._severity

    def notify_soc(self):
        return f"SOC alert sent for {self.id}"

    def to_dict(self):
        data = super().to_dict()
        data["threat_type"] = self.threat_type
        data["source_ip"] = self.source_ip
        return data


class GeneralIncident(Incident):
    def classify(self):
        self._severity = detect_severity(self.combined_text())
        return self._severity


class IncidentIterator:
    def __init__(self, incidents, severity=None):
        self.incidents = incidents
        self.severity = severity
        self.index = 0

    def __iter__(self):
        return self

    def __next__(self):
        while self.index < len(self.incidents):
            incident = self.incidents[self.index]
            self.index += 1

            if self.severity is None or incident.severity == self.severity:
                return incident

        raise StopIteration


def create_incident_from_record(record):
    incident_type = detect_type(f"{record['title']} {record['description']}")

    if incident_type == "network":
        return NetworkIncident(**record)
    if incident_type == "security":
        return SecurityIncident(**record)
    if incident_type == "app":
        return AppIncident(**record)

    return GeneralIncident(**record)


def batch_incidents(incidents, batch_size=3):
    for i in range(0, len(incidents), batch_size):
        yield incidents[i : i + batch_size]

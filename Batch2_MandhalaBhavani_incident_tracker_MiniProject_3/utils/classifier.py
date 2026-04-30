import re

NETWORK_PATTERN = re.compile(r"\b(\d{1,3}(?:\.\d{1,3}){3}|TCP|UDP|ICMP|VLAN|switch|firewall|DNS|packet loss|network)\b", re.IGNORECASE)
SECURITY_PATTERN = re.compile(r"\b(breach|ransomware|brute-force|malware|phishing|unauthorized|suspicious login)\b", re.IGNORECASE)
APP_PATTERN = re.compile(r"\b(error code|NullPointerException|[A-Za-z]+Exception|HTTP[- ]?\d{3}|stack trace|API|service|gateway|scheduled job|job failed)\b", re.IGNORECASE)
CRITICAL_PATTERN = re.compile(r"\b(outage|down|breach|ransomware|prod)\b|(?<!non-)\bproduction\b", re.IGNORECASE)
HIGH_PATTERN = re.compile(r"\b(timeout|failing|unavailable|unreachable|suspicious)\b", re.IGNORECASE)
MEDIUM_PATTERN = re.compile(r"\b(slow|degraded|warning|intermittent)\b", re.IGNORECASE)


def detect_type(text):
    if SECURITY_PATTERN.search(text):
        return "security"
    if NETWORK_PATTERN.search(text):
        return "network"
    if APP_PATTERN.search(text):
        return "app"
    return "general"


def detect_severity(text):
    if CRITICAL_PATTERN.search(text):
        return "critical"
    if HIGH_PATTERN.search(text):
        return "high"
    if MEDIUM_PATTERN.search(text):
        return "medium"
    return "low"

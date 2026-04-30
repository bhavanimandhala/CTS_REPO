import os

MOCK_API = os.getenv("MOCK_API", "true").lower() != "false"

SERVICENOW_INSTANCE = os.getenv("SERVICENOW_INSTANCE", "demo")
SERVICENOW_USERNAME = os.getenv("SERVICENOW_USERNAME", "")
SERVICENOW_PASSWORD = os.getenv("SERVICENOW_PASSWORD", "")
SERVICENOW_BASE_URL = f"https://{SERVICENOW_INSTANCE}.service-now.com/api/now/table/incident"

JIRA_DOMAIN = os.getenv("JIRA_DOMAIN", "demo")
JIRA_EMAIL = os.getenv("JIRA_EMAIL", "")
JIRA_API_TOKEN = os.getenv("JIRA_API_TOKEN", "")
JIRA_PROJECT_KEY = os.getenv("JIRA_PROJECT_KEY", "PROJ")
JIRA_BASE_URL = f"https://{JIRA_DOMAIN}.atlassian.net/rest/api/3/issue"

AZURE_ORG = os.getenv("AZURE_ORG", "demo-org")
AZURE_PROJECT = os.getenv("AZURE_PROJECT", "demo-project")
AZURE_PAT = os.getenv("AZURE_PAT", "")
AZURE_ASSIGNED_TO = os.getenv("AZURE_ASSIGNED_TO", "")
AZURE_BASE_URL = f"https://dev.azure.com/{AZURE_ORG}/{AZURE_PROJECT}/_apis/wit/workitems/$Bug?api-version=7.1"

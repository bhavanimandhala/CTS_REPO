# IT Incident Auto-Triage and Tracker

This project is a Python CLI application that reads incident records from JSON, classifies each incident by type and severity, creates mock tickets for ServiceNow, Jira, and Azure Boards, and generates an HTML and JSON report.

## Requirements

Python 3.x is required. No database or UI is needed. The project runs in mock mode by default, so no live API credentials are required.

## Run

From the project folder:

```powershell
cd incident_tracker
python main.py
```

To process only one severity:

```powershell
python main.py --severity critical
```

## Configuration

Mock mode is enabled by default in `config.py`.

To use live API values, set `MOCK_API=false` and provide the needed environment variables:

```powershell
$env:MOCK_API="false"
$env:SERVICENOW_INSTANCE="your-instance"
$env:SERVICENOW_USERNAME="your-username"
$env:SERVICENOW_PASSWORD="your-password"
$env:JIRA_DOMAIN="your-domain"
$env:JIRA_EMAIL="your-email"
$env:JIRA_API_TOKEN="your-token"
$env:JIRA_PROJECT_KEY="PROJ"
$env:AZURE_ORG="your-org"
$env:AZURE_PROJECT="your-project"
$env:AZURE_PAT="your-pat"
```

Live mode requires the `requests` package.

## Output

After a successful run, the generated files are:

```text
output/report.html
output/report.json
```

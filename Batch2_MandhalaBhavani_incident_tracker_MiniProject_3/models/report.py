import html
import json
from collections import Counter
from pathlib import Path


class ReportGenerator:
    def __init__(self, incidents):
        self.incidents = incidents

    def get_type_name(self, incident):
        return incident.incident_type.replace("Incident", "").lower()

    def build_ticket_badges(self, incident):
        badges = []
        labels = {
            "snow": "SNOW",
            "jira": "JIRA",
            "azure": "AZURE",
        }

        for key, label in labels.items():
            value = incident.ticket_ids.get(key, "N/A")
            badges.append(f"<span class=\"ticket ticket-ok\">{label}: {html.escape(str(value))}</span>")

        return "".join(badges)

    def generate_html(self, output_path):
        output_path = Path(output_path)
        rows = []
        type_counts = Counter(self.get_type_name(incident) for incident in self.incidents)
        severity_counts = Counter(incident.severity for incident in self.incidents)
        total_count = len(self.incidents)
        critical_count = severity_counts.get("critical", 0)
        high_count = severity_counts.get("high", 0)
        security_count = type_counts.get("security", 0)

        for incident in self.incidents:
            incident_type = self.get_type_name(incident)
            timestamp = incident.timestamp.strftime("%Y-%m-%d %H:%M")
            rows.append(
                "<tr>"
                f"<td>{html.escape(incident.id)}</td>"
                f"<td><span class=\"dot {html.escape(incident_type)}\"></span>{html.escape(incident.title)}</td>"
                f"<td><span class=\"severity-badge {html.escape(incident.severity)}\">{html.escape(incident.severity.upper())}</span></td>"
                f"<td>{html.escape(incident_type)}</td>"
                f"<td>{html.escape(incident.assigned_team)}</td>"
                f"<td>{html.escape(timestamp)}</td>"
                f"<td>{self.build_ticket_badges(incident)}</td>"
                "</tr>"
            )

        content = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>IT Incident Auto-Triage Report</title>
    <style>
        * {{
            box-sizing: border-box;
        }}
        body {{
            font-family: Arial, sans-serif;
            margin: 0;
            background: #eef3f9;
            color: #001f4d;
            font-size: 14px;
        }}
        .header {{
            background: #173c6d;
            color: #ffffff;
            padding: 24px 28px 22px;
        }}
        h1 {{
            margin: 0 0 4px;
            font-size: 28px;
            line-height: 1.2;
        }}
        .header p {{
            margin: 0;
            font-weight: bold;
        }}
        .page {{
            padding: 22px 23px 0;
        }}
        .section {{
            background: #ffffff;
            border: 1px solid #d5e0ec;
            border-radius: 8px;
            margin-bottom: 20px;
            padding: 18px 20px;
        }}
        h2 {{
            margin: 0 0 16px;
            font-size: 16px;
        }}
        h3 {{
            margin: 18px 0 10px;
            font-size: 16px;
        }}
        .cards {{
            display: flex;
            flex-wrap: wrap;
            gap: 13px;
        }}
        .card {{
            width: 137px;
            min-height: 83px;
            border: 1px solid #d7e1ee;
            border-radius: 7px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: #fbfcff;
        }}
        .card-number {{
            font-size: 30px;
            line-height: 1;
            font-weight: bold;
            color: #173c6d;
            margin-bottom: 8px;
        }}
        .card-critical {{
            color: #d52828;
        }}
        .card-high {{
            color: #eb5a16;
        }}
        .card-security {{
            color: #6759ff;
        }}
        .card-label {{
            color: #334b68;
        }}
        table {{
            width: 100%;
            border-collapse: collapse;
        }}
        th, td {{
            padding: 11px 12px;
            text-align: left;
            vertical-align: middle;
            border-bottom: 1px solid #e3eaf3;
        }}
        th {{
            background: #173c6d;
            color: #ffffff;
            font-size: 14px;
        }}
        .dot {{
            width: 9px;
            height: 9px;
            display: inline-block;
            border-radius: 50%;
            margin-right: 10px;
        }}
        .dot.network {{
            background: #3168d8;
        }}
        .dot.security {{
            background: #f0a11c;
        }}
        .dot.app {{
            background: #16a05d;
        }}
        .severity-badge {{
            display: inline-block;
            border-radius: 999px;
            padding: 4px 10px;
            font-size: 12px;
            font-weight: bold;
        }}
        .severity-badge.critical {{
            background: #ffdfe3;
            color: #c90016;
        }}
        .severity-badge.high {{
            background: #ffe9d1;
            color: #e05a00;
        }}
        .severity-badge.medium {{
            background: #fff4cc;
            color: #856300;
        }}
        .severity-badge.low {{
            background: #dff5e8;
            color: #047857;
        }}
        .ticket {{
            display: inline-block;
            border-radius: 999px;
            padding: 5px 9px;
            margin: 0 7px 5px 0;
            font-weight: bold;
            font-size: 12px;
        }}
        .ticket-ok {{
            background: #c9f8dd;
            color: #006d36;
        }}
        .footer {{
            text-align: center;
            color: #8aa0bf;
            padding: 26px 0 8px;
        }}
    </style>
</head>
<body>
    <div class="header">
        <h1>IT Incident Auto-Triage Report</h1>
        <p>Total Incidents: {total_count}</p>
    </div>
    <main class="page">
        <section class="section">
            <h2>Summary</h2>
            <div class="cards">
                <div class="card">
                    <div class="card-number">{total_count}</div>
                    <div class="card-label">Total incidents</div>
                </div>
                <div class="card">
                    <div class="card-number card-critical">{critical_count}</div>
                    <div class="card-label">Critical</div>
                </div>
                <div class="card">
                    <div class="card-number card-high">{high_count}</div>
                    <div class="card-label">High</div>
                </div>
                <div class="card">
                    <div class="card-number card-security">{security_count}</div>
                    <div class="card-label">Security threats</div>
                </div>
            </div>
        </section>
        <section class="section">
            <h2>Incident Detail</h2>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Severity</th>
                        <th>Type</th>
                        <th>Team</th>
                        <th>Timestamp</th>
                        <th>Tickets</th>
                    </tr>
                </thead>
                <tbody>
                    {"".join(rows)}
                </tbody>
            </table>
        </section>
        <div class="footer">IT Incident Auto-Triage &amp; Tracker - Mini Project 3</div>
    </main>
</body>
</html>
"""

        with open(output_path, "w", encoding="utf-8") as file:
            file.write(content)

        return output_path

    def export_json(self, output_path):
        output_path = Path(output_path)
        data = [incident.to_dict() for incident in self.incidents]

        with open(output_path, "w", encoding="utf-8") as file:
            json.dump(data, file, indent=2)

        return output_path

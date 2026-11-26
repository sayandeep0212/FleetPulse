import json
import sys
from typing import List, Dict, Any
from condense.pipeline import CondensePipelineEngine


def replay_telemetry_stream(records: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Feeds sequential telemetry records into Condense pipeline and collects sinks."""
    pipeline = CondensePipelineEngine()
    scored_records = []
    emitted_alerts = []
    emitted_recs = []
    dlq_records = []

    for rec in records:
        output = pipeline.process_telemetry(rec)
        if not output["is_valid"]:
            dlq_records.append(output["dlq_record"])
        else:
            scored_records.append(output["scored_record"])
            emitted_alerts.extend(output["alerts"])
            if output["recommendation"]:
                emitted_recs.append(output["recommendation"])

    return {
        "scored_count": len(scored_records),
        "alerts_count": len(emitted_alerts),
        "recs_count": len(emitted_recs),
        "dlq_count": len(dlq_records),
        "latest_scored": scored_records[-1] if scored_records else None,
        "alerts": emitted_alerts,
        "recommendations": emitted_recs,
    }


if __name__ == "__main__":
    if len(sys.argv) > 1:
        filepath = sys.argv[1]
        with open(filepath, "r") as f:
            data = json.load(f)
            summary = replay_telemetry_stream(data)
            print(json.dumps(summary, indent=2))
    else:
        print("Usage: python -m condense.replay <telemetry_sample.json>")

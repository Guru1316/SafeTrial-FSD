import unittest
from datetime import datetime, timedelta, timezone

from app import app


class AnalyzeEndpointTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_recent_location_is_safe(self):
        response = self.client.post(
            "/analyze",
            json={"lastUpdated": datetime.now(timezone.utc).isoformat()},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json["status"], "SAFE")

    def test_stale_location_is_risk_across_timezones(self):
        stale_time = datetime.now(timezone(timedelta(hours=5, minutes=30))) - timedelta(hours=3)
        response = self.client.post("/analyze", json={"lastUpdated": stale_time.isoformat()})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json["status"], "RISK")

    def test_invalid_timestamp_returns_bad_request(self):
        response = self.client.post("/analyze", json={"lastUpdated": "not-a-date"})

        self.assertEqual(response.status_code, 400)
        self.assertIn("error", response.json)

    def test_non_object_body_returns_bad_request(self):
        response = self.client.post("/analyze", data="[]", content_type="application/json")

        self.assertEqual(response.status_code, 400)
        self.assertIn("error", response.json)


if __name__ == "__main__":
    unittest.main()

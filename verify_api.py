import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

def print_response(response, tag):
    print(f"\n--- {tag} ---")
    print(f"Status Code: {response.status_code}")
    try:
        print(json.dumps(response.json(), indent=2))
    except:
        print(response.text)

def run_tests():
    # 1. List Companies
    resp = requests.get(f"{BASE_URL}/companies/")
    print_response(resp, "List Companies")

    # 2. Create Company
    new_company = {
        "name": "New Startup",
        "website": "https://newstartup.io",
        "location": "Remote"
    }
    resp = requests.post(f"{BASE_URL}/companies/", json=new_company)
    print_response(resp, "Create Company")
    company_id = resp.json().get('id')

    # 3. List Applications
    resp = requests.get(f"{BASE_URL}/applications/")
    print_response(resp, "List Applications")

    # 4. Create Application
    new_app = {
        "company": company_id,
        "role": "Full Stack Dev",
        "status": "APPLIED",
        "applied_date": "2024-01-01",
        "notes": "Testing API"
    }
    resp = requests.post(f"{BASE_URL}/applications/", json=new_app)
    print_response(resp, "Create Application")
    app_id = resp.json().get('id')

    # 5. Update Application
    update_data = {"status": "OFFER"}
    resp = requests.patch(f"{BASE_URL}/applications/{app_id}/", json=update_data)
    print_response(resp, "Update Application")

    # 6. Delete Application
    resp = requests.delete(f"{BASE_URL}/applications/{app_id}/")
    print(f"\n--- Delete Application ---\nStatus Code: {resp.status_code}")

if __name__ == "__main__":
    try:
        run_tests()
    except requests.exceptions.ConnectionError:
        print("Error: Could not connect to server. Is it running?")

import sys
import pytest
from datetime import datetime
from fastapi.testclient import TestClient

# ==========================================
# 1. Supabase Database Mocking Setup
# ==========================================

class MockSupabaseClient:
    def __init__(self):
        self.mock_data = {
            "users": [],
            "schemes": [
                {
                    "id": 1,
                    "title": "Pradhan Mantri Awas Yojana",
                    "title_hi": "प्रधानमंत्री आवास योजना",
                    "category": "Housing",
                    "state": "national",
                    "benefit": "Financial assistance for housing",
                    "benefit_hi": "आवास के लिए वित्तीय सहायता",
                    "department": "Ministry of Housing",
                    "department_hi": "आवास मंत्रालय",
                    "max_age": 70,
                    "gender": "All",
                    "income": "",
                    "education": "",
                    "employment": "",
                    "scheme_type": "",
                    "minority": "No",
                    "disability": "No",
                    "marital_status": "Any",
                    "children": "Any",
                    "family_income": "LIG",
                    "urban_rural": "Any",
                    "farmer_type": "Any",
                    "occupation": "Any",
                    "description": "Financial assistance for building or buying a house.",
                    "description_hi": "घर बनाने या खरीदने के लिए वित्तीय सहायता।",
                    "documents": ["Aadhaar Card", "Income Certificate"],
                    "official_link": "https://pmaymis.gov.in",
                    "apply_link": "https://pmaymis.gov.in/apply",
                    "status": "open",
                    "scheme_level": "central",
                    "is_active": True,
                    "created_at": "2026-08-03T12:00:00Z"
                }
            ],
            "bookmarks": [],
            "feedback": [],
            "faq_items": [
                {
                    "id": 1,
                    "question": "What is LabhGhar?",
                    "answer": "LabhGhar is a platform for finding government schemes.",
                    "is_active": True,
                    "sort_order": 1
                }
            ]
        }

    def reset(self):
        self.mock_data["users"] = []
        self.mock_data["bookmarks"] = []
        self.mock_data["feedback"] = []
        # Keep static tables like schemes and faq_items intact
        
    def table(self, name):
        # Always return query on current mock_data state
        data = self.mock_data.get(name, [])
        return MockTableQuery(self, name, data)


class MockTableQuery:
    def __init__(self, client, name, data):
        self.client = client
        self.name = name
        self.data = data

    def select(self, *args, **kwargs):
        return self

    def eq(self, col, val):
        self.data = [row for row in self.data if row.get(col) == val]
        return self

    def neq(self, col, val):
        self.data = [row for row in self.data if row.get(col) != val]
        return self

    def in_(self, col, vals):
        self.data = [row for row in self.data if row.get(col) in vals]
        return self

    def gte(self, col, val):
        try:
            self.data = [row for row in self.data if row.get(col) >= val]
        except Exception:
            pass
        return self

    def or_(self, cond):
        # Basic parsing for state.eq.national,state.eq.state_name
        # Simple fallback: return all since we're using mock queries
        return self

    def order(self, *args, **kwargs):
        return self

    def insert(self, row):
        if isinstance(row, list):
            inserted = row
        else:
            inserted = [row]
        
        for r in inserted:
            if "id" not in r:
                r["id"] = len(self.client.mock_data[self.name]) + 1
            if "created_at" not in r:
                r["created_at"] = datetime.now().isoformat()
            self.client.mock_data[self.name].append(r)
        
        # Point query state to the inserted rows
        self.data = inserted
        return self

    def update(self, row):
        for r in self.data:
            r.update(row)
        return self

    def execute(self):
        class Result:
            def __init__(self, data):
                self.data = data
                self.count = len(data)
        return Result(self.data)


# Instantiate the mock Supabase client
mock_supabase = MockSupabaseClient()

# Create a mock database module and bind to sys.modules BEFORE importing FastAPI app
class MockDatabaseModule:
    supabase = mock_supabase
    def get_sb(self):
        return mock_supabase

sys.modules["database"] = MockDatabaseModule

# Now import FastAPI App and TestClient
from main import app

client = TestClient(app)

@pytest.fixture(autouse=True)
def run_before_and_after_tests():
    # Reset mock database before each test
    mock_supabase.reset()
    yield

# ==========================================
# 2. Base & Health Endpoints Tests
# ==========================================

def test_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "LabhGhar API chal raha hai!"}

def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"
    assert response.json()["version"] == "2.0"

def test_ping():
    response = client.get("/api/ping")
    assert response.status_code == 200
    assert response.json() == {"ping": "pong"}

# ==========================================
# 3. Authentication & User Profile Tests
# ==========================================

def test_auth_signup_and_login():
    signup_data = {
        "name": "Ramesh Kumar",
        "email": "ramesh@example.com",
        "password": "Password123",
        "category": "General",
        "age": 30,
        "state": "Rajasthan",
        "gender": "Male"
    }

    # 1. Signup test
    response = client.post("/api/auth/signup", json=signup_data)
    assert response.status_code == 200
    res_data = response.json()
    assert "access_token" in res_data
    assert res_data["user"]["name"] == "Ramesh Kumar"
    assert res_data["user"]["email"] == "ramesh@example.com"
    
    # Verify user was saved in mock database
    assert len(mock_supabase.mock_data["users"]) == 1

    # 2. Duplicate signup should fail
    response = client.post("/api/auth/signup", json=signup_data)
    assert response.status_code == 400
    assert "Email pehle se registered hai" in response.json()["detail"]

    # 3. Login test
    login_data = {
        "email": "ramesh@example.com",
        "password": "Password123"
    }
    response = client.post("/api/auth/login", json=login_data)
    assert response.status_code == 200
    assert "access_token" in response.json()

    # 4. Login with invalid password
    bad_login = {
        "email": "ramesh@example.com",
        "password": "WrongPassword"
    }
    response = client.post("/api/auth/login", json=bad_login)
    assert response.status_code == 401
    assert "Galat email ya password" in response.json()["detail"]

def test_auth_profile_and_verification():
    # 1. Signup
    signup_data = {
        "name": "Karan Johar",
        "email": "karan@example.com",
        "password": "Password123",
        "category": "General",
        "age": 40,
        "state": "Maharashtra",
        "gender": "Male"
    }
    signup_res = client.post("/api/auth/signup", json=signup_data)
    assert signup_res.status_code == 200
    token = signup_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Get /me
    me_res = client.get("/api/auth/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["name"] == "Karan Johar"

    # 3. Get /token-info
    info_res = client.get("/api/auth/token-info", headers=headers)
    assert info_res.status_code == 200
    assert info_res.json()["user_id"] is not None

    # 4. Update profile
    update_data = {
        "phone": "9876543210",
        "income": "500000",
        "education": "Graduate"
    }
    update_res = client.put("/api/auth/update-profile", json=update_data, headers=headers)
    assert update_res.status_code == 200
    assert update_res.json()["phone"] == "9876543210"
    assert update_res.json()["income"] == "500000"
    assert update_res.json()["education"] == "Graduate"

    # 5. Change password
    change_pw_data = {
        "old_password": "Password123",
        "new_password": "NewPassword123"
    }
    change_res = client.post("/api/auth/change-password", json=change_pw_data, headers=headers)
    assert change_res.status_code == 200

    # 6. Forgot password (no auth required)
    reset_data = {
        "email": "karan@example.com",
        "new_password": "ResetPassword123"
    }
    reset_res = client.post("/api/auth/forgot-password", json=reset_data)
    assert reset_res.status_code == 200

    # 7. Generate verification PIN
    pin_res = client.post("/api/auth/generate-pin", headers=headers)
    assert pin_res.status_code == 200
    pin = pin_res.json()["pin"]
    assert len(pin) == 6

    # 8. Verify correct PIN
    verify_res = client.post("/api/auth/verify-pin", json={"pin": pin}, headers=headers)
    assert verify_res.status_code == 200
    assert verify_res.json()["verified"] is True

    # 9. Verify incorrect PIN should fail
    verify_bad = client.post("/api/auth/verify-pin", json={"pin": "000000"}, headers=headers)
    assert verify_bad.status_code == 401


# ==========================================
# 4. Schemes Endpoints Tests
# ==========================================

def test_get_schemes():
    response = client.get("/api/schemes")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) > 0
    assert response.json()[0]["title"] == "Pradhan Mantri Awas Yojana"

def test_get_scheme_by_id():
    response = client.get("/api/schemes/1")
    assert response.status_code == 200
    assert response.json()["title"] == "Pradhan Mantri Awas Yojana"

def test_get_scheme_not_found():
    response = client.get("/api/schemes/999")
    assert response.status_code == 404

# ==========================================
# 5. Bookmarks Endpoints Tests
# ==========================================

def test_bookmarks_unauthorized():
    # Fetch bookmarks without token
    response = client.get("/api/bookmarks")
    assert response.status_code == 401

def test_bookmarks_authorized():
    # 1. Register a user
    signup_data = {
        "name": "Suresh Kumar",
        "email": "suresh@example.com",
        "password": "Password123",
        "category": "General",
        "age": 28,
        "state": "Gujarat",
        "gender": "Male"
    }
    signup_res = client.post("/api/auth/signup", json=signup_data)
    token = signup_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Initially bookmarks list should be empty
    response = client.get("/api/bookmarks", headers=headers)
    assert response.status_code == 200
    assert response.json() == []

    # 3. Check bookmark count
    response = client.get("/api/bookmarks/count", headers=headers)
    assert response.status_code == 200
    assert response.json() == {"count": 0}

# ==========================================
# 6. Feedback Endpoints Tests
# ==========================================

def test_feedback_faq():
    response = client.get("/api/feedback/faq")
    assert response.status_code == 200
    assert len(response.json()) > 0
    assert response.json()[0]["question"] == "What is LabhGhar?"

def test_submit_feedback():
    # 1. Sign up user
    signup_data = {
        "name": "Amit Shah",
        "email": "amit@example.com",
        "password": "Password123",
        "category": "General",
        "age": 45,
        "state": "Delhi",
        "gender": "Male"
    }
    signup_res = client.post("/api/auth/signup", json=signup_data)
    token = signup_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Submit feedback
    feedback_data = {
        "type": "bug",
        "message": "App is crash on search screen",
        "email": "amit@example.com",
        "rating": 4
    }
    response = client.post("/api/feedback", json=feedback_data, headers=headers)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert len(mock_supabase.mock_data["feedback"]) == 1

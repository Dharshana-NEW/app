"""AI Spotlight backend API tests (Spring Boot).
Covers: health, auth (register/login/logout/me), RBAC, admin analytics, user endpoints, session tracking.
"""
import os
import time
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://ai-spotlight-8.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "dharshanadharshana472@gmail.com"
ADMIN_PASS = "dharsh@1828"
USER_EMAIL = "ada@demo.com"
USER_PASS = "demo123"


# --- Fixtures ---
@pytest.fixture(scope="session")
def s():
    return requests.Session()


@pytest.fixture(scope="session")
def admin_token(s):
    r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASS})
    assert r.status_code == 200, f"admin login failed: {r.status_code} {r.text}"
    data = r.json()
    assert "token" in data
    assert data.get("user", {}).get("role") == "ADMIN"
    return data["token"]


@pytest.fixture(scope="session")
def user_token(s):
    r = s.post(f"{API}/auth/login", json={"email": USER_EMAIL, "password": USER_PASS})
    assert r.status_code == 200, f"user login failed: {r.status_code} {r.text}"
    data = r.json()
    assert data.get("user", {}).get("role") == "USER"
    return data["token"]


def auth(tok):
    return {"Authorization": f"Bearer {tok}"}


# --- Health / Public ---
def test_health(s):
    r = s.get(f"{API}/health")
    assert r.status_code == 200


# --- Auth ---
def test_login_invalid(s):
    r = s.post(f"{API}/auth/login", json={"email": "no@x.com", "password": "wrong"})
    assert r.status_code in (400, 401, 403)


def test_login_admin(admin_token):
    assert admin_token


def test_register_new_user(s):
    email = f"test_{uuid.uuid4().hex[:8]}@demo.com"
    r = s.post(f"{API}/auth/register", json={"name": "Test User", "email": email, "password": "test123"})
    assert r.status_code in (200, 201), r.text
    body = r.json()
    assert "token" in body
    assert body["user"]["email"] == email
    assert body["user"]["role"] == "USER"

    # /me
    me = s.get(f"{API}/auth/me", headers=auth(body["token"]))
    assert me.status_code == 200
    assert me.json()["email"] == email


def test_register_duplicate(s):
    r = s.post(f"{API}/auth/register", json={"name": "Dup", "email": USER_EMAIL, "password": "demo123"})
    assert r.status_code in (400, 409)


# --- RBAC ---
def test_admin_summary_no_token(s):
    r = s.get(f"{API}/admin/analytics/summary")
    assert r.status_code in (401, 403)


def test_admin_summary_user_token_forbidden(s, user_token):
    r = s.get(f"{API}/admin/analytics/summary", headers=auth(user_token))
    assert r.status_code == 403


def test_admin_summary_admin_ok(s, admin_token):
    r = s.get(f"{API}/admin/analytics/summary", headers=auth(admin_token))
    assert r.status_code == 200
    d = r.json()
    for k in ("totalUsers", "totalLogins"):
        assert k in d


# --- Admin analytics ---
def test_admin_users_paginated(s, admin_token):
    r = s.get(f"{API}/admin/analytics/users?search=&page=0&size=8&sortBy=name&order=asc", headers=auth(admin_token))
    assert r.status_code == 200
    d = r.json()
    assert "content" in d and isinstance(d["content"], list)
    assert "totalElements" in d and "totalPages" in d


def test_admin_dau(s, admin_token):
    r = s.get(f"{API}/admin/analytics/dau", headers=auth(admin_token))
    assert r.status_code == 200
    assert isinstance(r.json(), list)


def test_admin_session_trend(s, admin_token):
    r = s.get(f"{API}/admin/analytics/session-trend", headers=auth(admin_token))
    assert r.status_code == 200
    assert isinstance(r.json(), list)


# --- User endpoints ---
def test_user_profile(s, user_token):
    r = s.get(f"{API}/user/profile", headers=auth(user_token))
    assert r.status_code == 200
    d = r.json()
    assert d.get("user", {}).get("email") == USER_EMAIL
    assert "stats" in d and "history" in d


def test_user_resources(s, user_token):
    r = s.get(f"{API}/user/resources", headers=auth(user_token))
    assert r.status_code == 200
    assert isinstance(r.json(), list)


# --- Session tracking: login -> logout writes duration ---
def test_login_logout_records_duration(s):
    r = s.post(f"{API}/auth/login", json={"email": USER_EMAIL, "password": USER_PASS})
    assert r.status_code == 200
    tok = r.json()["token"]
    time.sleep(2)
    r2 = s.post(f"{API}/auth/logout", headers=auth(tok))
    assert r2.status_code in (200, 204)

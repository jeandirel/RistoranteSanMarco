#!/usr/bin/env python3
"""
Backend API tests for Ristorante San Marco
Tests all API endpoints with validation scenarios and MongoDB persistence
"""

import requests
import json
import os
from pymongo import MongoClient
from datetime import datetime

# Configuration from .env (with safe defaults for any environment)
BASE_URL = os.getenv("NEXT_PUBLIC_BASE_URL", "http://localhost:3000")
API_URL = f"{BASE_URL}/api"
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "sanmarco")

# Test results tracking
test_results = []
created_reservation_id = None

def log_result(test_name, passed, details=""):
    """Log test result"""
    status = "✅ PASS" if passed else "❌ FAIL"
    result = f"{status} - {test_name}"
    if details:
        result += f"\n    Details: {details}"
    print(result)
    test_results.append({"test": test_name, "passed": passed, "details": details})

def test_health_endpoint():
    """Test 1: GET /api - Health check"""
    print("\n=== Test 1: GET /api - Health endpoint ===")
    try:
        response = requests.get(API_URL, timeout=10)
        
        # Check status code
        if response.status_code != 200:
            log_result("Health endpoint status code", False, f"Expected 200, got {response.status_code}")
            return False
        
        # Check JSON response
        data = response.json()
        if data.get("ok") != True or data.get("service") != "Ristorante San Marco API":
            log_result("Health endpoint response", False, f"Unexpected response: {data}")
            return False
        
        # Check CORS headers
        cors_header = response.headers.get("Access-Control-Allow-Origin")
        if not cors_header:
            log_result("Health endpoint CORS headers", False, "CORS headers missing")
            return False
        
        log_result("Health endpoint", True, f"Response: {data}, CORS: {cors_header}")
        return True
        
    except Exception as e:
        log_result("Health endpoint", False, f"Exception: {str(e)}")
        return False

def test_create_reservation_happy_path():
    """Test 2: POST /api/reservations - Happy path"""
    print("\n=== Test 2: POST /api/reservations - Happy path ===")
    global created_reservation_id
    
    try:
        payload = {
            "name": "Marco Bianchi",
            "email": "marco@example.fr",
            "phone": "06 12 34 56 78",
            "date": "2026-07-04",
            "time": "20:00",
            "guests": 4,
            "notes": "Anniversaire"
        }
        
        response = requests.post(f"{API_URL}/reservations", json=payload, timeout=10)
        
        # Check status code
        if response.status_code != 200:
            log_result("Create reservation status code", False, f"Expected 200, got {response.status_code}. Response: {response.text}")
            return False
        
        # Check JSON response structure
        data = response.json()
        if not data.get("ok"):
            log_result("Create reservation response", False, f"ok field not true: {data}")
            return False
        
        reservation = data.get("reservation")
        if not reservation:
            log_result("Create reservation response", False, "No reservation object in response")
            return False
        
        # Validate reservation fields
        required_fields = ["id", "name", "email", "phone", "date", "time", "guests", "notes", "status", "createdAt"]
        missing_fields = [f for f in required_fields if f not in reservation]
        if missing_fields:
            log_result("Create reservation fields", False, f"Missing fields: {missing_fields}")
            return False
        
        # Validate field values
        if reservation["name"] != "Marco Bianchi":
            log_result("Create reservation name", False, f"Expected 'Marco Bianchi', got '{reservation['name']}'")
            return False
        
        if reservation["guests"] != 4:
            log_result("Create reservation guests", False, f"Expected 4, got {reservation['guests']}")
            return False
        
        if reservation["status"] != "pending":
            log_result("Create reservation status", False, f"Expected 'pending', got '{reservation['status']}'")
            return False
        
        # Validate createdAt is ISO string
        try:
            datetime.fromisoformat(reservation["createdAt"].replace("Z", "+00:00"))
        except:
            log_result("Create reservation createdAt", False, f"Invalid ISO date: {reservation['createdAt']}")
            return False
        
        # Store ID for later tests
        created_reservation_id = reservation["id"]
        
        log_result("Create reservation happy path", True, f"Created reservation with ID: {created_reservation_id}")
        return True
        
    except Exception as e:
        log_result("Create reservation happy path", False, f"Exception: {str(e)}")
        return False

def test_create_reservation_validation():
    """Test 3: POST /api/reservations - Validation"""
    print("\n=== Test 3: POST /api/reservations - Validation ===")
    
    test_cases = [
        {
            "name": "Missing name",
            "payload": {"name": "", "phone": "0612345678", "date": "2026-07-04", "time": "20:00", "guests": 2},
            "expected_status": 400
        },
        {
            "name": "Missing date",
            "payload": {"name": "Test User", "phone": "0612345678", "time": "20:00", "guests": 2},
            "expected_status": 400
        },
        {
            "name": "Missing phone",
            "payload": {"name": "Test User", "date": "2026-07-04", "time": "20:00", "guests": 2},
            "expected_status": 400
        },
        {
            "name": "Missing guests",
            "payload": {"name": "Test User", "phone": "0612345678", "date": "2026-07-04", "time": "20:00"},
            "expected_status": 400
        }
    ]
    
    all_passed = True
    for test_case in test_cases:
        try:
            response = requests.post(f"{API_URL}/reservations", json=test_case["payload"], timeout=10)
            
            if response.status_code != test_case["expected_status"]:
                log_result(f"Validation - {test_case['name']}", False, 
                          f"Expected {test_case['expected_status']}, got {response.status_code}")
                all_passed = False
                continue
            
            data = response.json()
            if "error" not in data:
                log_result(f"Validation - {test_case['name']}", False, "No error field in response")
                all_passed = False
                continue
            
            log_result(f"Validation - {test_case['name']}", True, f"Error message: {data['error']}")
            
        except Exception as e:
            log_result(f"Validation - {test_case['name']}", False, f"Exception: {str(e)}")
            all_passed = False
    
    return all_passed

def test_get_reservations():
    """Test 4: GET /api/reservations - List reservations"""
    print("\n=== Test 4: GET /api/reservations - List reservations ===")
    
    try:
        response = requests.get(f"{API_URL}/reservations", timeout=10)
        
        # Check status code
        if response.status_code != 200:
            log_result("Get reservations status code", False, f"Expected 200, got {response.status_code}")
            return False
        
        # Check JSON response structure
        data = response.json()
        if "reservations" not in data:
            log_result("Get reservations response", False, "No 'reservations' field in response")
            return False
        
        reservations = data["reservations"]
        if not isinstance(reservations, list):
            log_result("Get reservations response", False, "reservations is not a list")
            return False
        
        # Check if our created reservation is in the list
        if created_reservation_id:
            found = any(r.get("id") == created_reservation_id for r in reservations)
            if not found:
                log_result("Get reservations - find created", False, 
                          f"Created reservation {created_reservation_id} not found in list")
                return False
        
        # Verify sorting by createdAt desc
        if len(reservations) > 1:
            dates = [r.get("createdAt") for r in reservations if r.get("createdAt")]
            if dates != sorted(dates, reverse=True):
                log_result("Get reservations sorting", False, "List not sorted by createdAt desc")
                return False
        
        log_result("Get reservations", True, f"Found {len(reservations)} reservations, sorted correctly")
        return True
        
    except Exception as e:
        log_result("Get reservations", False, f"Exception: {str(e)}")
        return False

def test_contact_endpoint():
    """Test 5: POST /api/contact - Contact form"""
    print("\n=== Test 5: POST /api/contact - Contact form ===")
    
    # Happy path
    try:
        payload = {
            "name": "Test User",
            "email": "test@example.fr",
            "message": "Bonjour, ceci est un message de test"
        }
        
        response = requests.post(f"{API_URL}/contact", json=payload, timeout=10)
        
        if response.status_code != 200:
            log_result("Contact endpoint status code", False, f"Expected 200, got {response.status_code}")
            return False
        
        data = response.json()
        if not data.get("ok"):
            log_result("Contact endpoint response", False, f"ok field not true: {data}")
            return False
        
        message = data.get("message")
        if not message:
            log_result("Contact endpoint response", False, "No message object in response")
            return False
        
        # Validate message fields
        required_fields = ["id", "name", "email", "message", "createdAt"]
        missing_fields = [f for f in required_fields if f not in message]
        if missing_fields:
            log_result("Contact endpoint fields", False, f"Missing fields: {missing_fields}")
            return False
        
        log_result("Contact endpoint happy path", True, f"Created message with ID: {message['id']}")
        
    except Exception as e:
        log_result("Contact endpoint happy path", False, f"Exception: {str(e)}")
        return False
    
    # Validation tests
    validation_cases = [
        {"name": "", "email": "test@example.fr", "message": "Test"},
        {"name": "Test", "email": "", "message": "Test"},
        {"name": "Test", "email": "test@example.fr", "message": ""}
    ]
    
    for payload in validation_cases:
        try:
            response = requests.post(f"{API_URL}/contact", json=payload, timeout=10)
            if response.status_code != 400:
                log_result("Contact validation", False, f"Expected 400 for {payload}, got {response.status_code}")
                return False
        except Exception as e:
            log_result("Contact validation", False, f"Exception: {str(e)}")
            return False
    
    log_result("Contact endpoint validation", True, "All validation tests passed")
    return True

def test_unknown_endpoint():
    """Test 6: GET /api/unknown - 404 handling"""
    print("\n=== Test 6: GET /api/unknown - 404 handling ===")
    
    try:
        response = requests.get(f"{API_URL}/unknown", timeout=10)
        
        if response.status_code != 404:
            log_result("Unknown endpoint status code", False, f"Expected 404, got {response.status_code}")
            return False
        
        data = response.json()
        if "error" not in data:
            log_result("Unknown endpoint response", False, "No error field in response")
            return False
        
        log_result("Unknown endpoint", True, f"Correctly returned 404 with error: {data['error']}")
        return True
        
    except Exception as e:
        log_result("Unknown endpoint", False, f"Exception: {str(e)}")
        return False

def test_mongodb_persistence():
    """Test 7: MongoDB persistence sanity check"""
    print("\n=== Test 7: MongoDB persistence sanity check ===")
    
    if not created_reservation_id:
        log_result("MongoDB persistence", False, "No reservation ID to check")
        return False
    
    try:
        client = MongoClient(MONGO_URL, serverSelectionTimeoutMS=5000)
        db = client[DB_NAME]
        
        # Query the reservation by id
        reservation = db.reservations.find_one({"id": created_reservation_id})
        
        if not reservation:
            log_result("MongoDB persistence", False, f"Reservation {created_reservation_id} not found in MongoDB")
            return False
        
        # Verify fields
        if reservation.get("status") != "pending":
            log_result("MongoDB persistence status", False, f"Expected status 'pending', got '{reservation.get('status')}'")
            return False
        
        if reservation.get("name") != "Marco Bianchi":
            log_result("MongoDB persistence name", False, f"Expected name 'Marco Bianchi', got '{reservation.get('name')}'")
            return False
        
        log_result("MongoDB persistence", True, 
                  f"Found reservation in MongoDB with correct id={created_reservation_id}, status=pending, name=Marco Bianchi")
        
        client.close()
        return True
        
    except Exception as e:
        log_result("MongoDB persistence", False, f"Exception: {str(e)}")
        return False

def main():
    """Run all tests"""
    print("=" * 80)
    print("BACKEND API TESTS - Ristorante San Marco")
    print("=" * 80)
    print(f"Base URL: {BASE_URL}")
    print(f"API URL: {API_URL}")
    print(f"MongoDB: {MONGO_URL}/{DB_NAME}")
    print("=" * 80)
    
    # Run tests in order
    tests = [
        test_health_endpoint,
        test_create_reservation_happy_path,
        test_create_reservation_validation,
        test_get_reservations,
        test_contact_endpoint,
        test_unknown_endpoint,
        test_mongodb_persistence
    ]
    
    for test_func in tests:
        test_func()
    
    # Summary
    print("\n" + "=" * 80)
    print("TEST SUMMARY")
    print("=" * 80)
    
    passed = sum(1 for r in test_results if r["passed"])
    total = len(test_results)
    
    print(f"\nTotal: {passed}/{total} tests passed")
    
    if passed == total:
        print("\n✅ ALL TESTS PASSED")
    else:
        print("\n❌ SOME TESTS FAILED")
        print("\nFailed tests:")
        for r in test_results:
            if not r["passed"]:
                print(f"  - {r['test']}: {r['details']}")
    
    print("=" * 80)
    
    return passed == total

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)

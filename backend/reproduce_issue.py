import requests
import json

BASE_URL = "http://127.0.0.1:8000/api/v1"

def reproduce():
    # 1. Upload a text document
    print("Uploading document...")
    upload_payload = {
        "title": "Test Financial Doc",
        "content": "Compound interest is the interest on a loan or deposit calculated based on both the initial principal and the accumulated interest from previous periods. It is often described as 'interest on interest'. The formula for compound interest is A = P(1 + r/n)^(nt), where A is the future value, P is the principal, r is the rate, n is the number of times checks are paid, and t is the time."
    }
    
    try:
        response = requests.post(f"{BASE_URL}/documents/upload-text", json=upload_payload)
        response.raise_for_status()
        doc_data = response.json()
        document_id = doc_data['id']
        print(f"Document uploaded successfully. ID: {document_id}")
    except Exception as e:
        print(f"Failed to upload document: {e}")
        print(response.text)
        return

    # 2. Generate Quiz
    print("Generating quiz...")
    quiz_payload = {
        "document_id": document_id,
        "num_questions": 3,
        "difficulty": "medium"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/quiz/generate", json=quiz_payload)
        response.raise_for_status()
        quiz_data = response.json()
        print("Quiz generated successfully!")
        print(json.dumps(quiz_data, indent=2))
    except Exception as e:
        print(f"Failed to generate quiz: {e}")
        try:
            print(response.json())
        except:
            print(response.text)

if __name__ == "__main__":
    reproduce()

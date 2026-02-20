import os
import google.generativeai as genai

# Set up the API key (in a real scenario, this would come from environment)
# For testing purposes, we'll show the structure
api_key = os.getenv("GOOGLE_API_KEY", "YOUR_GOOGLE_API_KEY_HERE")

if api_key != "YOUR_GOOGLE_API_KEY_HERE":
    genai.configure(api_key=api_key)
    model = genai.GenerativeModel('gemini-1.5-flash')
    
    # Example usage
    response = model.generate_content("Hello, how does the Gemini API work?")
    print(response.text)
else:
    print("Google API key not set. To use the Gemini API:")
    print("1. Get your API key from https://makersuite.google.com/app/apikey")
    print("2. Set the GOOGLE_API_KEY environment variable")
    print("3. The Gemini API can then generate content like this:")
    print("   genai.configure(api_key=your_api_key)")
    print("   model = genai.GenerativeModel('gemini-1.5-flash')")
    print("   response = model.generate_content('Your prompt here')")
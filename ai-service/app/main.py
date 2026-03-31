from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
import re
import uvicorn

app = FastAPI(title="ResumeMatch AI Service", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalyzeRequest(BaseModel):
    resume_text: str
    job_description: str

class KeywordSuggestionRequest(BaseModel):
    job_description: str
    current_skills: List[str]

class KeywordAnalysis(BaseModel):
    keyword: str
    category: str
    importance: str
    suggestion: Optional[str] = None

class AnalyzeResponse(BaseModel):
    score: int
    keywordAnalysis: Dict[str, List[KeywordAnalysis]]
    categoryScores: Dict[str, int]
    suggestions: List[Dict[str, str]]

def extract_keywords(text: str) -> List[str]:
    """Simple keyword extraction"""
    if not text:
        return []
    
    # Convert to lowercase
    text = text.lower()
    
    # Remove punctuation
    text = re.sub(r'[^\w\s]', '', text)
    
    # Split into words
    words = text.split()
    
    # Common stop words
    stop_words = {'a', 'an', 'and', 'are', 'as', 'at', 'be', 'but', 'by', 'for', 'in', 
                  'is', 'it', 'of', 'on', 'or', 'the', 'to', 'with', 'from', 'have', 
                  'has', 'was', 'were', 'will', 'would', 'could', 'should', 'this', 'that',
                  'experience', 'years', 'using', 'knowledge', 'skills', 'ability'}
    
    # Filter words
    keywords = [w for w in words if w not in stop_words and len(w) > 2]
    
    # Remove duplicates
    seen = set()
    unique_keywords = []
    for kw in keywords:
        if kw not in seen:
            seen.add(kw)
            unique_keywords.append(kw)
    
    return unique_keywords[:30]

def calculate_match_score(resume_text: str, job_desc: str) -> Dict:
    """Calculate match score between resume and job description"""
    resume_keywords = set(extract_keywords(resume_text))
    job_keywords = set(extract_keywords(job_desc))
    
    common = resume_keywords.intersection(job_keywords)
    missing = job_keywords - resume_keywords
    
    if len(job_keywords) > 0:
        score = int((len(common) / len(job_keywords)) * 100)
    else:
        score = 0
    
    return {
        'score': score,
        'common_keywords': list(common),
        'missing_keywords': list(missing),
        'total_job_keywords': len(job_keywords)
    }

@app.get("/")
async def root():
    return {"message": "ResumeMatch AI Service is running", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": "2026-03-27T11:00:00Z"}

@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze_resume(request: AnalyzeRequest):
    """Analyze resume against job description"""
    try:
        if not request.resume_text or not request.job_description:
            raise HTTPException(status_code=400, detail="Resume text and job description are required")
        
        match_data = calculate_match_score(request.resume_text, request.job_description)
        
        # Create present keywords list
        present_keywords = [
            KeywordAnalysis(
                keyword=kw,
                category="skills",
                importance="high"
            ) for kw in match_data['common_keywords'][:10]
        ]
        
        # Create missing keywords list with suggestions
        missing_keywords = [
            KeywordAnalysis(
                keyword=kw,
                category="skills",
                importance="high" if i < 3 else "medium",
                suggestion=f"Add '{kw}' to your resume skills section"
            ) for i, kw in enumerate(match_data['missing_keywords'][:10])
        ]
        
        # Generate suggestions
        suggestions = []
        if match_data['score'] < 50:
            suggestions.append({
                "priority": "high",
                "action": "Add more relevant keywords from the job description"
            })
        if len(match_data['missing_keywords']) > 10:
            suggestions.append({
                "priority": "medium",
                "action": f"Add {len(match_data['missing_keywords'])} missing keywords to improve your match score"
            })
        if match_data['score'] >= 80:
            suggestions.append({
                "priority": "low",
                "action": "Your resume matches well! Consider highlighting your top skills more prominently"
            })
        else:
            suggestions.append({
                "priority": "low",
                "action": "Customize your resume's summary section to include key terms from the job description"
            })
        
        # Calculate category scores
        category_scores = {
            "skills": match_data['score'],
            "experience": min(100, match_data['score'] + 10),
            "education": min(100, match_data['score'] + 5),
            "responsibilities": match_data['score']
        }
        
        return AnalyzeResponse(
            score=match_data['score'],
            keywordAnalysis={
                "present": present_keywords,
                "missing": missing_keywords
            },
            categoryScores=category_scores,
            suggestions=suggestions
        )
    except Exception as e:
        print(f"Error in analyze: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/suggest-keywords")
async def suggest_keywords(request: KeywordSuggestionRequest):
    """Suggest keywords to improve resume match"""
    try:
        if not request.job_description:
            return {"suggested_keywords": []}
        
        job_keywords = extract_keywords(request.job_description)
        current_skills_lower = [skill.lower() for skill in request.current_skills]
        
        suggested = []
        for kw in job_keywords[:15]:
            if kw not in current_skills_lower:
                # Determine category based on common tech terms
                tech_terms = ['python', 'javascript', 'react', 'node', 'aws', 'docker', 'kubernetes', 'mongodb', 'sql']
                category = "technical_skills" if kw in tech_terms else "general"
                
                suggested.append({
                    "keyword": kw,
                    "category": category,
                    "priority": "high"
                })
        
        return {"suggested_keywords": suggested}
    except Exception as e:
        print(f"Error in suggest keywords: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

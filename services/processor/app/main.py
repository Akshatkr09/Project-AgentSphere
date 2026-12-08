import os
import secrets
from fastapi import FastAPI, HTTPException, Header, Depends
from pydantic import BaseModel, Field
import re
if os.getenv('NODE_ENV') == 'production' and not os.getenv('PROCESSOR_API_KEY'):
    raise RuntimeError('PROCESSOR_API_KEY is required in production')

app = FastAPI(title="AgentSphere Processor", version="1.0.0")
class ChunkRequest(BaseModel):
    text: str = Field(min_length=1, max_length=200000)
    chunk_size: int = Field(default=700, ge=100, le=2000)
    overlap: int = Field(default=80, ge=0, le=300)
@app.get('/health')
def health(): return {"status":"ok","service":"agentsphere-processor"}
def verify_processor_key(x_processor_key: str | None = Header(default=None)):
    expected = os.getenv('PROCESSOR_API_KEY')
    if expected and not secrets.compare_digest(x_processor_key or '', expected):
        raise HTTPException(status_code=401, detail='Unauthorized')

@app.post('/chunk', dependencies=[Depends(verify_processor_key)])
def chunk(body: ChunkRequest):
    text = re.sub(r'\s+', ' ', body.text).strip()
    if not text: raise HTTPException(400, 'Text is empty')
    chunks=[]; start=0
    while start < len(text):
        end=min(start+body.chunk_size,len(text))
        if end < len(text):
            boundary=text.rfind(' ',start,end)
            if boundary > start+body.chunk_size//2: end=boundary
        chunks.append(text[start:end].strip())
        if end == len(text): break
        start=max(start+1,end-body.overlap)
    return {"chunks":chunks,"count":len(chunks)}

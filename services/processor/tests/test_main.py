from fastapi.testclient import TestClient
from app.main import app
client=TestClient(app)
def test_chunk_text():
 r=client.post('/chunk',json={'text':'hello world '*100,'chunk_size':100,'overlap':10}); assert r.status_code==200; assert r.json()['count']>1
def test_reject_empty():
 r=client.post('/chunk',json={'text':'   '}); assert r.status_code==400
def test_health(): assert client.get('/health').json()['status']=='ok'

def test_chunk_requires_shared_key_when_configured(monkeypatch):
    monkeypatch.setenv('PROCESSOR_API_KEY', 'test-secret')
    payload = {'text': 'private processor payload'}
    assert client.post('/chunk', json=payload).status_code == 401
    response = client.post('/chunk', json=payload, headers={'x-processor-key': 'test-secret'})
    assert response.status_code == 200

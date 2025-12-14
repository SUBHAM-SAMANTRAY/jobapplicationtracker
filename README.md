# Job Application Tracker API

Comprehensive job tracking system with RESTful API using Django and Django REST Framework.

## Prerequisites
- Python 3.x installed
- pip (Python package manager)

## Step-by-Step Run Instructions

### 1. Install Dependencies
Open your terminal in this directory and run:
```bash
pip install django djangorestframework
```
*(If you have a `requirements.txt`, you would use `pip install -r requirements.txt`, but we installed packages directly).*

### 2. Apply Database Migrations
Initialize the SQLite database:
```bash
python manage.py migrate
```

### 3. (Optional) Seed Data
Populate the database with sample companies and applications:
```bash
python seed_data.py
```

### 4. Start the Server
Run the Django development server:
```bash
python manage.py runserver
```
You should see output indicating the server is running at `http://127.0.0.1:8000/`.

### 5. Verify and Test
**Option A: Browser**
Visit [http://127.0.0.1:8000/api/](http://127.0.0.1:8000/api/) to explore the Browsable API.

**Option B: Verification Script**
Open a new terminal window (keep the server running in the first one) and run:
```bash
python verify_api.py
```

## API Endpoints
- **Companies**: `/api/companies/`
- **Applications**: `/api/applications/`

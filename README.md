# AI Debate Analyzer Using NLP

A full-stack, objective reasoning web application that analyzes debate arguments using computational linguistics and Natural Language Processing (NLP). Users can input a debate topic and argument, designate a position (**PRO** or **CON**), and receive a multi-dimensional evaluation covering relevance, clarity, empirical argument strength, sentiment polarity, rhetorical tone, keywords, counterarguments, and actionable suggestions.

Additionally, the system features a **PRO vs CON Argument Comparison** mode for objective, side-by-side contrast without political or ideological bias.

---

## 🌟 Key Features

1. **Debate Analysis Engine (`POST /api/analyze`)**:
   - **Overall Quality Score (0–100)**: Calibrated rubric combining relevance, strength, clarity, and empirical logic.
   - **Topical Relevance**: Measures lexical coverage, TF-IDF cosine similarity, and semantic concept intersection between the resolution and the claims.
   - **Syntactic Clarity & Readability**: Evaluates Flesch Reading Ease, Flesch-Kincaid Grade Level, average sentence length, and discourse transition markers.
   - **Argument Strength & Logic**: Scans for empirical data, research indicators, causal derivational connectors (`because`, `results in`, `enables`), stance consistency, and absolutes vs. nuanced modals.
   - **Sentiment & Rhetorical Tone**: VADER polarity intensity, positive/negative distribution, and tone classification (*Analytical*, *Assertive*, *Cautious*, *Persuasive*).
   - **TF-IDF Keyword Extraction**: Unigrams and bigrams weighted by TF-IDF and tagged with parts of speech (*Core Entity*, *Key Phrase*, *Concept*).
   - **Domain & Topic Classification**: Automatic categorization across 8 major debate domains (*Technology*, *Education*, *Ethics*, *Economy*, *Governance*, *Healthcare*, *Environment*, *Human Rights*) with subtopics.
   - **Dynamic Strengths & Vulnerabilities**: Concrete linguistic observations reflecting the specific text.
   - **Synthesized Counterargument**: Rebuttal derived from the opposing perspective with defense strategies.
   - **Actionable Improvement Suggestions**: Specific steps to elevate rhetorical rigor.

2. **Argument Comparison Mode (`POST /api/compare`)**:
   - Compares PRO and CON arguments head-to-head.
   - Computes vector cosine similarity and semantic overlap between the two positions.
   - Categorizes shared keywords, PRO-distinct concepts, and CON-distinct concepts.
   - Generates an **Objective Rhetorical Synthesis** explaining stylistic differences without declaring a political winner.

3. **Curated Debate Topics Library (`topicsData.js` & `TopicBrowser.jsx`)**:
   - Built-in catalog of **16+ high-impact debate topics** spanning 5 major domains:
     - **Technology & AI**: AI in Education, Social Media Regulation, AI Unemployment, Autonomous Weapons.
     - **Ethics & Society**: Human Genetic Engineering, Privacy vs. National Security, Biomedical Animal Testing.
     - **Economy & Work**: Remote Work vs. In-Office, 4-Day Workweek Mandate, Universal Basic Income (UBI), Cryptocurrency Utility.
     - **Environment & Energy**: Nuclear Energy & Net-Zero, Global Carbon Taxation, Single-Use Plastics Bans.
     - **Education & Healthcare**: Tuition-Free Higher Education, Universal Single-Payer Healthcare.
   - **One-Click Argument Inserters**: Users can load topics with pre-configured, empirically phrased **PRO** and **CON** arguments, or load full side-by-side arguments directly into the Comparison view.

4. **Debate History & Persistence (`GET /api/history`)**:
   - MongoDB database integration to persist and retrieve previous analyses and comparisons.
   - Includes graceful, automatic in-memory fallback if a local MongoDB server is not running.

4. **Modern Responsive UI with Liquid Glass & Dark Mode**:
   - Built with React 19, Vite, and Tailwind CSS.
   - **Liquid Glass Effect**: Translucent glassmorphic panels (`backdrop-filter: blur(16px)`), specular edge reflections, subtle glowing gradient orbs, and fluid floating background ambient meshes.
   - **Persistent Dark Mode**: Toggle between light and dark themes via the Navbar icon button; state is persisted in `localStorage` and automatically respects system preference (`prefers-color-scheme`).
   - Calibrated visual hierarchy with dynamic SVG radial gauges, score meters, and interactive glass pills.
   - Pre-configured sample debates for one-click instant testing.

---

## 🔬 The 10-Stage NLP Pipeline

The application implements a genuine Python NLP pipeline with no mock or hardcoded results:

```text
Input (Topic, Argument, Position)
  │
  ├── [Stage 1] Text Preprocessing & Contraction Expansion
  ├── [Stage 2] Sentence & Word Tokenization (NLTK)
  ├── [Stage 3] Stop-Word Removal & POS-Context Lemmatization (NLTK WordNet)
  ├── [Stage 4] Sentiment Intensity & Rhetorical Tone (NLTK VADER)
  ├── [Stage 5] Keyword & Bigram Extraction (Scikit-Learn TF-IDF)
  ├── [Stage 6] Domain & Subtopic Identification (Semantic Lexicons)
  ├── [Stage 7] Topical Relevance & Vector Cosine Similarity
  ├── [Stage 8] Syntactic Clarity & Readability (Flesch-Kincaid & Syllables)
  ├── [Stage 9] Argument Strength & Causal Derivation Analysis
  └── [Stage 10] Counterargument Synthesis & Actionable Suggestions
  │
Final Structured Output
```

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Lucide React
- **Backend API**: Python 3.10+, Flask, Flask-CORS, python-dotenv
- **NLP & Machine Learning**: NLTK (`punkt`, `stopwords`, `wordnet`, `vader_lexicon`, `averaged_perceptron_tagger`), Scikit-Learn (`TfidfVectorizer`, `cosine_similarity`), NumPy
- **Database**: MongoDB with PyMongo (with resilient in-memory fallback)

---

## 📁 Project Structure

```text
ai-debate-analyzer/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── ScoreMeter.jsx
│   │   │   ├── MetricCard.jsx
│   │   │   ├── KeywordBadge.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   └── ErrorAlert.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Analyzer.jsx
│   │   │   ├── Compare.jsx
│   │   │   ├── History.jsx
│   │   │   └── About.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── vite.config.js
│   └── package.json
│
├── backend/
│   ├── app.py
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── analyze.py
│   │   ├── compare.py
│   │   ├── history.py
│   │   └── health.py
│   ├── services/
│   │   ├── __init__.py
│   │   ├── analysis_service.py
│   │   ├── comparison_service.py
│   │   └── db_service.py
│   ├── nlp/
│   │   ├── __init__.py
│   │   ├── preprocessor.py
│   │   ├── sentiment.py
│   │   ├── keywords.py
│   │   ├── topics.py
│   │   ├── relevance.py
│   │   ├── clarity.py
│   │   ├── argument_strength.py
│   │   ├── counterargument.py
│   │   └── pipeline.py
│   ├── models/
│   │   ├── __init__.py
│   │   └── debate_model.py
│   ├── requirements.txt
│   ├── .env.example
│   └── .env
│
├── README.md
└── .gitignore
```

---

## 🚀 Quickstart Guide

### 1. Prerequisites
- **Python**: 3.10 or higher
- **Node.js**: v18+ and `npm`
- **MongoDB** *(Optional)*: Local MongoDB server or MongoDB Atlas cluster (a resilient fallback runs automatically if MongoDB is not present).

---

### 2. Backend Setup

1. Open a terminal in the project directory:
   ```bash
   cd backend
   ```

2. Create and activate a Python virtual environment:
   ```bash
   # Windows (PowerShell)
   py -3.10 -m venv venv
   .\venv\Scripts\Activate.ps1

   # Linux / macOS
   python3 -m venv venv
   source venv/bin/activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Download required NLTK data:
   ```bash
   python -c "import nltk; nltk.download('punkt'); nltk.download('punkt_tab'); nltk.download('stopwords'); nltk.download('wordnet'); nltk.download('vader_lexicon'); nltk.download('averaged_perceptron_tagger'); nltk.download('averaged_perceptron_tagger_eng'); nltk.download('omw-1.4')"
   ```

5. Configure environment variables in `backend/.env`:
   ```env
   PORT=5000
   DEBUG=True
   MONGODB_URI=mongodb://localhost:27017/debate_analyzer
   MONGODB_DB_NAME=debate_analyzer
   CORS_ORIGIN=*
   ```

6. Start the Flask server:
   ```bash
   python app.py
   ```
   *The backend will be live at `http://127.0.0.1:5000`.*

---

### 3. Frontend Setup

1. Open a second terminal:
   ```bash
   cd frontend
   ```

2. Install npm packages:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The React UI will be live at `http://localhost:3000`.*

---

## 📡 REST API Documentation

### 1. Analyze Argument
- **Endpoint**: `POST /api/analyze`
- **Content-Type**: `application/json`

**Sample Request**:
```json
{
  "topic": "Should AI be used in education?",
  "argument": "AI can help students learn through personalized explanations and adaptive practice because it tailors instruction to individual needs.",
  "position": "PRO"
}
```

**Sample Response**:
```json
{
  "success": true,
  "overall_score": 75,
  "overall_rating": "Solid / Well-Supported",
  "position": "PRO",
  "topic": "Should AI be used in education?",
  "relevance": {
    "score": 88,
    "rating": "Highly Relevant",
    "cosine_similarity": 0.42,
    "keyword_overlap_ratio": 0.85,
    "shared_terms": ["Ai", "education (via students, learn)"],
    "unaddressed_topic_terms": []
  },
  "clarity": {
    "score": 78,
    "rating": "Good Clarity",
    "reading_ease": 68.2,
    "grade_level": "Grade 9 (High School / Professional)"
  },
  "argument_strength": {
    "score": 70,
    "rating": "Compelling & Well-Formed",
    "causal_markers": ["because"],
    "strengths": [
      "Employs causal and logical connectors (because) to substantiate claims.",
      "Firmly reinforces the declared PRO stance with targeted evaluative vocabulary."
    ],
    "weaknesses": [
      "Lacks specific empirical evidence, academic studies, or statistical data to back the assertion."
    ]
  },
  "sentiment": {
    "compound": 0.49,
    "label": "Moderately Positive",
    "tone": "Analytical & Objective"
  },
  "keywords": [
    { "word": "Adaptive Practice", "score": 92, "category": "Key Phrase" },
    { "word": "Personalized Explanations", "score": 88, "category": "Key Phrase" }
  ],
  "topics": {
    "primary_domain": "Technology & AI",
    "confidence": 85,
    "subtopics": ["Adaptive Practice", "Personalized Explanations"]
  },
  "counterargument": {
    "opposing_position": "CON",
    "summary": "From the CON standpoint on \"Should AI be used in education?\", challengers argue that over-reliance on automation risks eroding foundational critical thinking and interpersonal mentorship.",
    "rebuttal_strategy": "To defend your PRO stance, address whether the benefits can be achieved while mitigating these CON risks."
  },
  "suggestions": [
    "Integrate empirical evidence: Cite specific academic research, statistical percentages, or real-world case studies.",
    "Pre-empt the CON objection: Acknowledge the opposing concern upfront and demonstrate why your position remains superior."
  ]
}
```

---

### 2. Compare Arguments
- **Endpoint**: `POST /api/compare`
- **Content-Type**: `application/json`

**Sample Request**:
```json
{
  "topic": "Should AI be used in education?",
  "pro_argument": "AI tutors can provide customized pacing and individualized explanations for students, allowing struggling learners to master concepts without peer pressure.",
  "con_argument": "Implementing AI in schools risks commodifying education, diminishing genuine teacher-student mentorship, and exposing sensitive pupil behavioral data to private tech conglomerates."
}
```

**Returns**:
- `comparison.similarity_score`: Vector overlap between both arguments.
- `comparison.shared_keywords`, `pro_unique_keywords`, `con_unique_keywords`.
- `comparison.metrics_comparison`: Head-to-head score differentials.
- `comparison.objective_synthesis`: Objective linguistic comparison without declaring a winner.

---

### 3. Debate History
- **Endpoint**: `GET /api/history?limit=15`
- **Returns**: Recent debate analyses and comparisons retrieved from MongoDB.

---

### 4. System Health
- **Endpoint**: `GET /api/health`
- **Returns**: Status of API services, MongoDB connectivity, and NLP pipeline.

---

## ⚖️ Non-Partisanship & Ethical AI

The AI Debate Analyzer adheres strictly to objective discourse standards:
- It **does not** promote any political party, dogma, or ideological conviction.
- Scoring focuses entirely on **substantive argumentative form**: lexical relevance, syntactic readability, evidence citations, and causal connections.
- Counterarguments are synthesized to stimulate critical thinking and constructive refutation.

---

## 📄 License
MIT License. Open for educational and non-commercial research use.

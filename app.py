from flask import Flask, render_template, request, jsonify
import random
import re

app = Flask(__name__)

# Business name generation data
PREFIXES = [
    "Smart", "Pro", "Elite", "Prime", "Apex", "Ultra", "Meta", "Neo", 
    "Quantum", "Digital", "Global", "Premier", "Advanced", "Dynamic", 
    "Strategic", "Innovative", "Creative", "Modern", "Future", "Next"
]

SUFFIXES = [
    "Solutions", "Systems", "Technologies", "Innovations", "Ventures", 
    "Enterprises", "Dynamics", "Studios", "Labs", "Works", "Hub", 
    "Group", "Partners", "Associates", "Collective", "Agency", "Co", 
    "Inc", "Corp", "LLC"
]

BUSINESS_WORDS = [
    "Tech", "Data", "Cloud", "AI", "Logic", "Sync", "Flow", "Link", 
    "Bridge", "Core", "Edge", "Fusion", "Wave", "Spark", "Boost", 
    "Launch", "Growth", "Scale", "Impact", "Vision", "Dream", "Build"
]

CREATIVE_WORDS = [
    "Phoenix", "Catalyst", "Nexus", "Zenith", "Pinnacle", "Vertex", 
    "Matrix", "Prism", "Aurora", "Eclipse", "Infinity", "Cosmos", 
    "Stellar", "Quantum", "Vortex", "Horizon", "Summit", "Beacon"
]

def generate_business_name(industry="general", style="professional"):
    """Generate a business name using NLP-inspired patterns and creativity"""
    names = []
    
    # Pattern 1: Prefix + Business Word + Suffix
    for _ in range(3):
        prefix = random.choice(PREFIXES)
        word = random.choice(BUSINESS_WORDS)
        suffix = random.choice(SUFFIXES)
        names.append(f"{prefix} {word} {suffix}")
    
    # Pattern 2: Creative Word + Business Word
    for _ in range(3):
        creative = random.choice(CREATIVE_WORDS)
        business = random.choice(BUSINESS_WORDS)
        names.append(f"{creative} {business}")
    
    # Pattern 3: Industry-specific combinations
    if industry != "general":
        industry_words = get_industry_words(industry)
        for _ in range(2):
            word1 = random.choice(industry_words)
            word2 = random.choice(BUSINESS_WORDS)
            names.append(f"{word1} {word2}")
    
    # Pattern 4: Creative portmanteau-style names
    for _ in range(2):
        word1 = random.choice(CREATIVE_WORDS)
        word2 = random.choice(BUSINESS_WORDS)
        # Simple portmanteau: first part of word1 + second part of word2
        if len(word1) > 3 and len(word2) > 3:
            portmanteau = word1[:len(word1)//2] + word2[len(word2)//2:]
            names.append(portmanteau)
    
    return names

def get_industry_words(industry):
    """Return industry-specific words"""
    industry_map = {
        "tech": ["Code", "Byte", "Digital", "Cyber", "Data", "Cloud", "AI", "Software"],
        "healthcare": ["Health", "Care", "Medical", "Wellness", "Life", "Vital", "Pure"],
        "finance": ["Capital", "Financial", "Investment", "Asset", "Wealth", "Trust"],
        "education": ["Learn", "Edu", "Knowledge", "Academic", "Study", "Scholar"],
        "retail": ["Shop", "Store", "Market", "Trade", "Commerce", "Sale"],
        "food": ["Fresh", "Taste", "Flavor", "Kitchen", "Culinary", "Gourmet"]
    }
    return industry_map.get(industry.lower(), BUSINESS_WORDS)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/contact')
def contact():
    return render_template('contact.html')

@app.route('/generate', methods=['POST'])
def generate_names():
    data = request.get_json()
    industry = data.get('industry', 'general')
    style = data.get('style', 'professional')
    
    names = generate_business_name(industry, style)
    return jsonify({'names': names})

@app.route('/submit_contact', methods=['POST'])
def submit_contact():
    name = request.form.get('name')
    email = request.form.get('email')
    message = request.form.get('message')
    
    # In a real app, you'd save this to a database or send an email
    print(f"Contact form submission: {name}, {email}, {message}")
    
    return render_template('contact.html', success=True)

if __name__ == '__main__':
    import os
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)
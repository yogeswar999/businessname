// Business Name Generator - Main JavaScript File

// DOM Content Loaded Event
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize the application
function initializeApp() {
    setupEventListeners();
    setupAnimations();
    setupTooltips();
}

// Set up all event listeners
function setupEventListeners() {
    // Name Generator Form
    const nameGeneratorForm = document.getElementById('nameGeneratorForm');
    if (nameGeneratorForm) {
        nameGeneratorForm.addEventListener('submit', handleNameGeneration);
    }

    // Contact Form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactFormSubmission);
    }

    // Copy buttons (delegated event listener)
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('copy-btn') || e.target.closest('.copy-btn')) {
            const button = e.target.closest('.copy-btn') || e.target;
            const nameText = button.getAttribute('data-name') || 
                           button.parentElement.querySelector('.card-title').textContent;
            copyToClipboard(nameText, button);
        }
    });

    // Smooth scrolling for internal links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Handle name generation form submission
async function handleNameGeneration(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {
        industry: formData.get('industry'),
        style: formData.get('style')
    };
    
    const button = e.target.querySelector('button[type="submit"]');
    const originalText = button.innerHTML;
    
    try {
        // Show loading state
        setButtonLoading(button, 'Generating...');
        
        // Hide previous results
        hideResults();
        
        // Make API call
        const response = await fetch('/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        // Display results with animation
        await displayResults(result.names);
        
        // Track analytics (if needed)
        trackEvent('name_generation', {
            industry: data.industry,
            style: data.style,
            results_count: result.names.length
        });
        
    } catch (error) {
        console.error('Error generating names:', error);
        showErrorMessage('Failed to generate names. Please try again.');
    } finally {
        // Reset button state
        resetButton(button, originalText);
    }
}

// Handle contact form submission
function handleContactFormSubmission(e) {
    const button = e.target.querySelector('button[type="submit"]');
    const originalText = button.innerHTML;
    
    // Show loading state
    setButtonLoading(button, 'Sending...');
    
    // Reset button after a delay (form will redirect)
    setTimeout(() => {
        if (button) {
            resetButton(button, originalText);
        }
    }, 3000);
}

// Display generated names with animations
async function displayResults(names) {
    const resultsSection = document.getElementById('resultsSection');
    const nameResults = document.getElementById('nameResults');
    
    if (!resultsSection || !nameResults) return;
    
    // Clear previous results
    nameResults.innerHTML = '';
    
    // Create name cards
    names.forEach((name, index) => {
        const col = createNameCard(name, index);
        nameResults.appendChild(col);
    });
    
    // Show results section
    resultsSection.style.display = 'block';
    
    // Animate cards appearing
    await animateResults();
    
    // Scroll to results
    resultsSection.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
    });
}

// Create a name card element
function createNameCard(name, index) {
    const col = document.createElement('div');
    col.className = 'col-md-6 col-lg-4 mb-3';
    col.style.opacity = '0';
    col.style.transform = 'translateY(20px)';
    
    col.innerHTML = `
        <div class="card h-100 name-card">
            <div class="card-body text-center">
                <h5 class="card-title">${escapeHtml(name)}</h5>
                <div class="card-actions">
                    <button class="btn btn-outline-primary btn-sm copy-btn me-2" 
                            data-name="${escapeHtml(name)}"
                            title="Copy to clipboard">
                        <i class="fas fa-copy me-1"></i>Copy
                    </button>
                    <button class="btn btn-outline-success btn-sm favorite-btn" 
                            data-name="${escapeHtml(name)}"
                            title="Add to favorites">
                        <i class="far fa-heart"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
    
    return col;
}

// Animate results appearing
function animateResults() {
    return new Promise((resolve) => {
        const cards = document.querySelectorAll('#nameResults .col-md-6');
        let delay = 0;
        
        cards.forEach((card, index) => {
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
                card.style.transition = 'all 0.4s ease';
                
                // Resolve promise after last card animates
                if (index === cards.length - 1) {
                    setTimeout(resolve, 400);
                }
            }, delay);
            
            delay += 100; // Stagger animation
        });
        
        // Fallback resolution
        if (cards.length === 0) resolve();
    });
}

// Copy text to clipboard
async function copyToClipboard(text, button) {
    try {
        await navigator.clipboard.writeText(text);
        
        // Show success feedback
        const originalContent = button.innerHTML;
        button.innerHTML = '<i class="fas fa-check me-1"></i>Copied!';
        button.classList.remove('btn-outline-primary');
        button.classList.add('btn-success');
        
        // Reset button after 2 seconds
        setTimeout(() => {
            button.innerHTML = originalContent;
            button.classList.remove('btn-success');
            button.classList.add('btn-outline-primary');
        }, 2000);
        
        // Show toast notification
        showToast('Name copied to clipboard!', 'success');
        
    } catch (error) {
        console.error('Failed to copy:', error);
        showToast('Failed to copy. Please try again.', 'error');
    }
}

// Utility Functions
function setButtonLoading(button, text) {
    button.innerHTML = `<i class="fas fa-spinner fa-spin me-2"></i>${text}`;
    button.disabled = true;
}

function resetButton(button, originalText) {
    button.innerHTML = originalText;
    button.disabled = false;
}

function hideResults() {
    const resultsSection = document.getElementById('resultsSection');
    if (resultsSection) {
        resultsSection.style.display = 'none';
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Show error message
function showErrorMessage(message) {
    showToast(message, 'error');
}

// Toast notification system
function showToast(message, type = 'info') {
    // Remove existing toasts
    const existingToast = document.querySelector('.custom-toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    const toast = document.createElement('div');
    toast.className = `custom-toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas ${getToastIcon(type)} me-2"></i>
            ${escapeHtml(message)}
        </div>
    `;
    
    document.body.appendChild(toast);
    
    // Show toast
    setTimeout(() => toast.classList.add('show'), 100);
    
    // Hide toast after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function getToastIcon(type) {
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    return icons[type] || icons.info;
}

// Setup animations
function setupAnimations() {
    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    document.querySelectorAll('.feature-card, .contact-info-card').forEach(el => {
        observer.observe(el);
    });
}

// Setup tooltips (if Bootstrap tooltips are available)
function setupTooltips() {
    if (typeof bootstrap !== 'undefined' && bootstrap.Tooltip) {
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.map(function (tooltipTriggerEl) {
            return new bootstrap.Tooltip(tooltipTriggerEl);
        });
    }
}

// Analytics tracking (placeholder)
function trackEvent(eventName, properties = {}) {
    // Implement your analytics tracking here
    // Example: Google Analytics, Mixpanel, etc.
    console.log('Event tracked:', eventName, properties);
}

// Auto-hide success alerts
function setupAlertAutoHide() {
    const successAlert = document.querySelector('.alert-success');
    if (successAlert && typeof bootstrap !== 'undefined' && bootstrap.Alert) {
        setTimeout(() => {
            const alert = new bootstrap.Alert(successAlert);
            alert.close();
        }, 5000);
    }
}

// Initialize alert auto-hide when DOM is ready
document.addEventListener('DOMContentLoaded', setupAlertAutoHide);

// Favorite functionality (local storage)
function toggleFavorite(name, button) {
    let favorites = JSON.parse(localStorage.getItem('businessNameFavorites') || '[]');
    const isFavorited = favorites.includes(name);
    
    if (isFavorited) {
        favorites = favorites.filter(fav => fav !== name);
        button.innerHTML = '<i class="far fa-heart"></i>';
        button.title = 'Add to favorites';
        showToast('Removed from favorites', 'info');
    } else {
        favorites.push(name);
        button.innerHTML = '<i class="fas fa-heart text-danger"></i>';
        button.title = 'Remove from favorites';
        showToast('Added to favorites!', 'success');
    }
    
    localStorage.setItem('businessNameFavorites', JSON.stringify(favorites));
}

// Add favorite button event listener
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('favorite-btn') || e.target.closest('.favorite-btn')) {
        const button = e.target.closest('.favorite-btn') || e.target;
        const name = button.getAttribute('data-name');
        toggleFavorite(name, button);
    }
});

// Export functions for external use (if needed)
window.BusinessNameGenerator = {
    copyToClipboard,
    showToast,
    trackEvent
};
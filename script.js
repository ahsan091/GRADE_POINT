// ============================================
// GPA Calculator - Enhanced JavaScript
// ============================================

// Use passive event listeners for better scroll performance
const passiveSupported = (() => {
  let passive = false;
  try {
    const options = { get passive() { passive = true; return false; } };
    window.addEventListener('test', null, options);
    window.removeEventListener('test', null, options);
  } catch(e) { passive = false; }
  return passive;
})();

const passiveOpts = passiveSupported ? { passive: true } : false;

document.addEventListener('DOMContentLoaded', function() {
  initTheme();
  initForms();
  initTouchOptimizations();
}, passiveOpts);

// ============================================
// Theme Management
// ============================================

function initTheme() {
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('theme') || 'dark';
  
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  themeToggle.addEventListener('click', function() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  });
}

// ============================================
// Form Initialization
// ============================================

function initForms() {
  const initialForm = document.getElementById('initialForm');
  const calculatorForm = document.getElementById('calculatorForm');
  const backBtn = document.getElementById('backBtn');
  const calculateAgainBtn = document.getElementById('calculateAgainBtn');
  
  initialForm.addEventListener('submit', handleInitialFormSubmit);
  calculatorForm.addEventListener('submit', handleCalculatorFormSubmit);
  backBtn.addEventListener('click', goBackToHome);
  calculateAgainBtn.addEventListener('click', resetCalculator);
}

// ============================================
// Initial Form Handler
// ============================================

function handleInitialFormSubmit(e) {
  e.preventDefault();
  
  const numSemester = parseInt(document.getElementById('numSemester').value);
  const numCourses = parseInt(document.getElementById('numCourses').value);
  const errorDiv = document.getElementById('initialError');
  const errorText = document.getElementById('initialErrorText');
  
  // Validation
  if (numSemester < 1 || numSemester > 12) {
    showError(errorDiv, errorText, 'Semesters must be between 1-12');
    return;
  }
  
  if (numCourses < 1 || numCourses > 7) {
    showError(errorDiv, errorText, 'Courses must be between 1-7');
    return;
  }
  
  errorDiv.classList.add('hidden');
  generateCalculatorForm(numSemester, numCourses);
  
  // Transition to calculator
  document.getElementById('homeSection').classList.add('hidden');
  document.getElementById('calculatorSection').classList.remove('hidden');
}

// ============================================
// Generate Calculator Form
// ============================================

function generateCalculatorForm(numSemester, numCourses) {
  const coursesContainer = document.getElementById('coursesContainer');
  const semestersContainer = document.getElementById('semestersContainer');
  const previousSemestersSection = document.getElementById('previousSemestersSection');
  const resultsSection = document.getElementById('resultsSection');
  
  resultsSection.classList.add('hidden');
  coursesContainer.innerHTML = '';
  semestersContainer.innerHTML = '';
  
  // Generate course cards
  for (let i = 0; i < numCourses; i++) {
    const courseCard = createCourseCard(i + 1);
    coursesContainer.appendChild(courseCard);
  }
  
  // Generate previous semester inputs
  if (numSemester > 1) {
    previousSemestersSection.classList.remove('hidden');
    
    for (let i = 0; i < numSemester - 1; i++) {
      const semesterInput = createSemesterInput(i + 1);
      semestersContainer.appendChild(semesterInput);
    }
  } else {
    previousSemestersSection.classList.add('hidden');
  }
  
  coursesContainer.dataset.numSemester = numSemester;
  coursesContainer.dataset.numCourses = numCourses;
}

// ============================================
// Create Course Card
// ============================================

function createCourseCard(courseNum) {
  const card = document.createElement('div');
  card.className = 'course-card';
  card.style.animationDelay = `${courseNum * 0.03}s`;
  
  card.innerHTML = `
    <div class="course-header">
      <span class="course-num">${courseNum}</span>
      <span class="course-title">Course</span>
    </div>
    <div class="course-inputs">
      <div class="mini-input-group">
        <label>Grade</label>
        <select id="grade-${courseNum}" class="mini-select" required>
          <option value="A">A (4.0)</option>
          <option value="A-">A- (3.67)</option>
          <option value="B+">B+ (3.33)</option>
          <option value="B">B (3.0)</option>
          <option value="B-">B- (2.67)</option>
          <option value="C+">C+ (2.33)</option>
          <option value="C">C (2.0)</option>
          <option value="C-">C- (1.67)</option>
          <option value="D+">D+ (1.33)</option>
          <option value="D">D (1.0)</option>
          <option value="F">F (0.0)</option>
        </select>
      </div>
      <div class="mini-input-group">
        <label>Credits</label>
        <input type="number" id="credit-${courseNum}" class="mini-input" value="3" min="1" max="6" step="0.5" required>
      </div>
    </div>
  `;
  
  return card;
}

// ============================================
// Create Semester Input
// ============================================

function createSemesterInput(semesterNum) {
  const div = document.createElement('div');
  div.className = 'semester-input';
  
  div.innerHTML = `
    <label>S${semesterNum}</label>
    <input type="number" id="semester-${semesterNum}" class="mini-input" value="3.00" min="0" max="4" step="0.01" required>
  `;
  
  return div;
}

// ============================================
// Calculator Form Handler
// ============================================

function handleCalculatorFormSubmit(e) {
  e.preventDefault();
  
  const coursesContainer = document.getElementById('coursesContainer');
  const numSemester = parseInt(coursesContainer.dataset.numSemester);
  const numCourses = parseInt(coursesContainer.dataset.numCourses);
  
  const grades = [];
  const credits = [];
  
  for (let i = 1; i <= numCourses; i++) {
    grades.push(document.getElementById(`grade-${i}`).value);
    credits.push(parseFloat(document.getElementById(`credit-${i}`).value));
  }
  
  const semesterGPAs = [];
  if (numSemester > 1) {
    for (let i = 1; i < numSemester; i++) {
      semesterGPAs.push(parseFloat(document.getElementById(`semester-${i}`).value));
    }
  }
  
  const { gpa, cgpa } = calculateGPA(grades, credits, semesterGPAs, numSemester);
  displayResults(gpa, cgpa);
}

// ============================================
// GPA Calculation Logic
// ============================================

function calculateGPA(grades, credits, semesterGPAs, numSemester) {
  const gradePoints = {
    'A': 4.00, 'A-': 3.67,
    'B+': 3.33, 'B': 3.00, 'B-': 2.67,
    'C+': 2.33, 'C': 2.00, 'C-': 1.67,
    'D+': 1.33, 'D': 1.00, 'F': 0.00
  };
  
  let qualityPoints = 0;
  let totalCredits = 0;
  
  for (let i = 0; i < grades.length; i++) {
    const credit = credits[i];
    const gradePoint = gradePoints[grades[i]] || 0;
    qualityPoints += gradePoint * credit;
    totalCredits += credit;
  }
  
  const gpa = totalCredits > 0 ? qualityPoints / totalCredits : 0;
  
  let cgpa = gpa;
  if (numSemester > 1 && semesterGPAs.length > 0) {
    const totalSemesterGPA = semesterGPAs.reduce((sum, g) => sum + g, 0);
    cgpa = (totalSemesterGPA + gpa) / numSemester;
  }
  
  return { gpa, cgpa };
}

// ============================================
// Display Results
// ============================================

function displayResults(gpa, cgpa) {
  const resultsSection = document.getElementById('resultsSection');
  const gpaValue = document.getElementById('gpaValue');
  const cgpaValue = document.getElementById('cgpaValue');
  const gpaGrade = document.getElementById('gpaGrade');
  const cgpaGrade = document.getElementById('cgpaGrade');
  const gpaRing = document.getElementById('gpaRing');
  const cgpaRing = document.getElementById('cgpaRing');
  const progressBar = document.getElementById('progressBar');
  const performanceText = document.getElementById('performanceText');
  
  resultsSection.classList.remove('hidden');
  
  // Animate values
  animateValue(gpaValue, 0, gpa, 1000);
  animateValue(cgpaValue, 0, cgpa, 1000);
  
  // Update grades
  gpaGrade.textContent = `Grade: ${getGradeLetter(gpa)}`;
  cgpaGrade.textContent = `Grade: ${getGradeLetter(cgpa)}`;
  
  // Animate rings
  setTimeout(() => {
    const gpaPercent = (gpa / 4) * 100;
    const cgpaPercent = (cgpa / 4) * 100;
    gpaRing.style.strokeDasharray = `${gpaPercent}, 100`;
    cgpaRing.style.strokeDasharray = `${cgpaPercent}, 100`;
  }, 100);
  
  // Update progress bar
  setTimeout(() => {
    const progressPercent = (gpa / 4) * 100;
    progressBar.style.width = `${progressPercent}%`;
    
    progressBar.className = 'perf-fill';
    if (gpa >= 3.5) {
      progressBar.classList.add('excellent');
      performanceText.textContent = "Outstanding! You're excelling academically.";
    } else if (gpa >= 3.0) {
      progressBar.classList.add('good');
      performanceText.textContent = "Great work! Solid academic performance.";
    } else if (gpa >= 2.0) {
      progressBar.classList.add('average');
      performanceText.textContent = "Good progress, room for improvement.";
    } else {
      progressBar.classList.add('needs-work');
      performanceText.textContent = "Focus on improving your grades.";
    }
  }, 200);
  
  // Confetti for good grades
  if (gpa >= 3.0) {
    setTimeout(() => launchConfetti(), 600);
  }
}

// ============================================
// Get Grade Letter
// ============================================

function getGradeLetter(score) {
  if (score >= 3.67) return 'A';
  if (score >= 3.33) return 'B+';
  if (score >= 3.00) return 'B';
  if (score >= 2.67) return 'B-';
  if (score >= 2.33) return 'C+';
  if (score >= 2.00) return 'C';
  if (score >= 1.67) return 'C-';
  if (score >= 1.33) return 'D+';
  if (score >= 1.00) return 'D';
  return 'F';
}

// ============================================
// Animate Value
// ============================================

function animateValue(element, start, end, duration) {
  const startTime = performance.now();
  
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easeOut = 1 - Math.pow(1 - progress, 3);
    const current = start + (end - start) * easeOut;
    
    element.textContent = current.toFixed(3);
    
    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }
  
  requestAnimationFrame(update);
}

// ============================================
// Confetti Effect (Optimized)
// ============================================

function launchConfetti() {
  const canvas = document.getElementById('confettiCanvas');
  const ctx = canvas.getContext('2d', { alpha: true });
  
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  const particles = [];
  const colors = ['#a855f7', '#6366f1', '#06b6d4', '#22c55e', '#f59e0b', '#ec4899'];
  
  // Reduce particles on mobile for better performance
  const isMobile = window.innerWidth < 768;
  const particleCount = isMobile ? 60 : 100;
  const spreadX = isMobile ? 100 : 200;
  
  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: canvas.width / 2 + (Math.random() - 0.5) * spreadX,
      y: canvas.height * 0.5,
      vx: (Math.random() - 0.5) * (isMobile ? 18 : 25),
      vy: Math.random() * -18 - 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * (isMobile ? 8 : 10) + 4,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 12,
      gravity: 0.35,
      opacity: 1,
      shape: Math.random() > 0.5 ? 'rect' : 'circle'
    });
  }
  
  let animationId;
  let lastTime = 0;
  const fps = 60;
  const frameInterval = 1000 / fps;
  
  function animate(currentTime) {
    const deltaTime = currentTime - lastTime;
    
    if (deltaTime >= frameInterval) {
      lastTime = currentTime - (deltaTime % frameInterval);
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      let activeParticles = 0;
      
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.opacity <= 0) continue;
        
        activeParticles++;
        
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.rotation += p.rotationSpeed;
        p.vx *= 0.99;
        
        if (p.y > canvas.height * 0.8) {
          p.opacity -= 0.04;
        }
        
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation * Math.PI / 180);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        
        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        
        ctx.restore();
      }
      
      if (activeParticles === 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
    }
    
    animationId = requestAnimationFrame(animate);
  }
  
  animationId = requestAnimationFrame(animate);
  
  setTimeout(() => {
    cancelAnimationFrame(animationId);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, 3500);
}

// ============================================
// Navigation Functions
// ============================================

function goBackToHome() {
  document.getElementById('calculatorSection').classList.add('hidden');
  document.getElementById('homeSection').classList.remove('hidden');
}

function resetCalculator() {
  const resultsSection = document.getElementById('resultsSection');
  const progressBar = document.getElementById('progressBar');
  const gpaRing = document.getElementById('gpaRing');
  const cgpaRing = document.getElementById('cgpaRing');
  
  resultsSection.classList.add('hidden');
  progressBar.style.width = '0%';
  gpaRing.style.strokeDasharray = '0, 100';
  cgpaRing.style.strokeDasharray = '0, 100';
  
  // Reset all inputs
  document.querySelectorAll('.mini-select').forEach(select => select.selectedIndex = 0);
  document.querySelectorAll('.mini-input').forEach(input => {
    input.value = input.type === 'number' && input.step === '0.01' ? '3.00' : '3';
  });
}

// ============================================
// Utility Functions
// ============================================

function showError(errorDiv, errorText, message) {
  errorText.textContent = message;
  errorDiv.classList.remove('hidden');
  
  setTimeout(() => {
    errorDiv.classList.add('hidden');
  }, 4000);
}

// Handle window resize with debounce for performance
let resizeTimeout;
window.addEventListener('resize', function() {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    const canvas = document.getElementById('confettiCanvas');
    if (canvas) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
  }, 100);
}, passiveOpts);

// ============================================
// Touch Optimizations
// ============================================

function initTouchOptimizations() {
  // Prevent double-tap zoom on buttons
  const buttons = document.querySelectorAll('button, .btn');
  buttons.forEach(btn => {
    btn.addEventListener('touchend', function(e) {
      e.preventDefault();
      this.click();
    }, passiveOpts);
  });
  
  // Add active states for touch devices
  if ('ontouchstart' in window) {
    document.body.classList.add('touch-device');
  }
}

// ============================================
// Viewport Height Fix for Mobile
// ============================================

function setVH() {
  const vh = window.innerHeight * 0.01;
  document.documentElement.style.setProperty('--vh', `${vh}px`);
}

setVH();
window.addEventListener('resize', setVH, passiveOpts);
window.addEventListener('orientationchange', () => {
  setTimeout(setVH, 100);
}, passiveOpts);

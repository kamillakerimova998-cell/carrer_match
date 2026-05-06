// Global App Data
const state = {
    users: JSON.parse(localStorage.getItem('users')) || [
        {
            id: 1,
            name: "Default Tech Company",
            email: "company@tech.com",
            password: "password123",
            role: "company",
            bio: "Building amazing things"
        },
        {
            id: 2,
            name: "Alice Smith",
            email: "student@school.edu",
            password: "password123",
            role: "student",
            bio: "Computer Science Student",
            skills: ["JavaScript", "React", "Python"],
            projects: [
                { title: "Portfolio Website", description: "Built with React and Tailwind" }
            ],
            appliedJobs: [],
            savedJobs: []
        }
    ],
    jobs: JSON.parse(localStorage.getItem('jobs')) || [
        {
            id: 1,
            companyId: 1,
            companyName: "Default Tech Company",
            title: "Frontend Developer Intern",
            description: "Help us build user interfaces for our latest developer tool.",
            skills: ["JavaScript", "React", "CSS"],
            testQuestion: "Write a short example showing how you use Array.map().",
            applicants: [],
            savedBy: []
        },
        {
            id: 2,
            companyId: 1,
            companyName: "Default Tech Company",
            title: "Python Automation Assistant",
            description: "Work on scraping tools and internal data pipelines.",
            skills: ["Python", "SQL"],
            testQuestion: "Why is Python useful for data automation tasks?",
            applicants: [],
            savedBy: []
        }
    ],
    currentUser: JSON.parse(localStorage.getItem('currentUser')) || null
};

// Sync app data to Local Storage
function saveData() {
    localStorage.setItem('users', JSON.stringify(state.users));
    localStorage.setItem('jobs', JSON.stringify(state.jobs));
    localStorage.setItem('currentUser', JSON.stringify(state.currentUser));
}

// Authentication Logic
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value.trim();
            const pass = document.getElementById('loginPassword').value;
            const role = document.getElementById('loginRole').value;

            const user = state.users.find(u => u.email === email && u.password === pass && u.role === role);
            if (user) {
                state.currentUser = user;
                saveData();
                alert("Login successful!");
                window.location.href = "dashboard.html";
            } else {
                alert("Invalid user credentials or role. Please try again.");
            }
        });
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('regName').value.trim();
            const email = document.getElementById('regEmail').value.trim();
            const pass = document.getElementById('regPassword').value;
            const role = document.getElementById('regRole').value;

            if (state.users.find(u => u.email === email)) {
                alert("An account with this email already exists.");
                return;
            }

            const newUser = {
                id: Date.now(),
                name,
                email,
                password: pass,
                role,
                bio: role === 'student' ? "Tell us about your background" : "Company Information",
                skills: [],
                projects: [],
                appliedJobs: [],
                savedJobs: []
            };

            state.users.push(newUser);
            state.currentUser = newUser;
            saveData();
            alert("Account registered successfully!");
            window.location.href = "dashboard.html";
        });
    }

    // Logout
    const logoutBtns = ['logoutBtn', 'logoutBtnProfile', 'logoutBtnPostJob'];
    logoutBtns.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.addEventListener('click', () => {
                state.currentUser = null;
                saveData();
                window.location.href = "login.html";
            });
        }
    });

    // Project addition inside profile
    const addProjBtn = document.getElementById('addProjectBtn');
    if (addProjBtn) {
        addProjBtn.addEventListener('click', () => {
            const title = document.getElementById('projTitle').value.trim();
            const desc = document.getElementById('projDesc').value.trim();

            if (!state.currentUser.projects) state.currentUser.projects = [];
            if (title && desc) {
                state.currentUser.projects.push({ title, description: desc });
                saveData();
                loadProfileData();
                document.getElementById('projTitle').value = '';
                document.getElementById('projDesc').value = '';
            }
        });
    }

    // Job Posting
    const postJobForm = document.getElementById('postJobForm');
    if (postJobForm) {
        if (!state.currentUser || state.currentUser.role !== 'company') {
            alert("Only companies can post jobs!");
            window.location.href = 'dashboard.html';
        }

        postJobForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = document.getElementById('jobTitle').value;
            const description = document.getElementById('jobDescription').value;
            const skillsStr = document.getElementById('jobSkills').value;
            const testQuestion = document.getElementById('jobTest').value;

            const skills = skillsStr.split(',').map(s => s.trim()).filter(s => s.length > 0);
            const newJob = {
                id: Date.now(),
                companyId: state.currentUser.id,
                companyName: state.currentUser.name,
                title,
                description,
                skills,
                testQuestion,
                applicants: [],
                savedBy: []
            };

            state.jobs.push(newJob);
            saveData();
            alert("Job posted successfully!");
            window.location.href = "dashboard.html";
        });
    }

    // Profile updates
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            state.currentUser.name = document.getElementById('profileName').value;
            state.currentUser.bio = document.getElementById('profileBio').value;

            const skillsStr = document.getElementById('profileSkills').value;
            state.currentUser.skills = skillsStr.split(',').map(s => s.trim()).filter(s => s.length > 0);

            saveData();
            alert("Profile updated successfully!");
            window.location.href = "dashboard.html";
        });
    }
});

// Load Profile Data
function loadProfileData() {
    if (!state.currentUser) return;
    document.getElementById('profileName').value = state.currentUser.name || '';
    document.getElementById('profileBio').value = state.currentUser.bio || '';

    if (state.currentUser.skills) {
        document.getElementById('profileSkills').value = state.currentUser.skills.join(', ');
    }

    const projContainer = document.getElementById('projectsList');
    projContainer.innerHTML = '';

    if (state.currentUser.projects) {
        state.currentUser.projects.forEach((proj, index) => {
            const div = document.createElement('div');
            div.className = 'project-item';
            div.innerHTML = `
                <span>${proj.title}</span> 
                <small>${proj.description}</small>
                <button onclick="deleteProject(${index})">X</button>
            `;
            projContainer.appendChild(div);
        });
    }
}

function deleteProject(index) {
    state.currentUser.projects.splice(index, 1);
    saveData();
    loadProfileData();
}

// Dashboard rendering
function loadDashboard() {
    const user = state.currentUser;
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('userName').innerText = user.name;
    document.getElementById('navUserDisplay').innerText = `Logged in as: ${user.name} (${user.role})`;

    if (user.role === 'student') {
        document.getElementById('studentDashboard').style.display = 'block';
        document.getElementById('companyDashboard').style.display = 'none';
        document.getElementById('profileLink').style.display = 'block';

        const stats = {
            applications: user.appliedJobs ? user.appliedJobs.length : 0,
            saved: user.savedJobs ? user.savedJobs.length : 0,
            recommended: 0
        };

        state.jobs.forEach(job => {
            if (calculateMatchPercentage(job, user) >= 60) {
                stats.recommended++;
            }
        });

        document.getElementById('statApplications').innerText = stats.applications;
        document.getElementById('statSaved').innerText = stats.saved;
        document.getElementById('statRecommended').innerText = stats.recommended;

        renderStudentJobs();
    } else {
        document.getElementById('companyDashboard').style.display = 'block';
        document.getElementById('studentDashboard').style.display = 'none';
        document.getElementById('postJobLink').style.display = 'block';

        // Calculate statistics for the company dashboard
        const myJobs = state.jobs.filter(j => j.companyId === user.id);
        document.getElementById('statApplications').innerText = myJobs.reduce((acc, job) => acc + job.applicants.length, 0);
        document.getElementById('statSaved').innerText = myJobs.length;
        document.getElementById('statRecommended').innerText = "—";

        renderCompanyJobs(myJobs);
    }
}

function renderStudentJobs() {
    const container = document.getElementById('studentDashboardJobs');
    container.innerHTML = '';
    let found = false;

    state.jobs.forEach(job => {
        let match = calculateMatchPercentage(job, state.currentUser);
        if (match >= 60) {
            found = true;
            container.appendChild(createJobCard(job, match));
        }
    });

    if (!found) {
        container.innerHTML = `<p style="color: var(--text-muted);">No recommendations found right now. Try updating your skills profile!</p>`;
    }
}

function renderCompanyJobs(jobs) {
    const container = document.getElementById('companyDashboardJobs');
    container.innerHTML = '';

    if (jobs.length === 0) {
        container.innerHTML = `<p style="color: var(--text-muted);">You have not posted any jobs yet.</p>`;
        return;
    }

    jobs.forEach(job => {
        container.appendChild(createJobCard(job, null));
    });
}

function loadJobs() {
    const container = document.getElementById('jobsContainer');
    if (!container) return;

    // Check role to display company features
    if (state.currentUser && state.currentUser.role === 'company') {
        document.getElementById('postJobLinkNav').style.display = 'block';
        document.getElementById('loginLinkNav').style.display = 'none';
    }

    renderJobCards(state.jobs);
}

function renderJobCards(jobsArray) {
    const container = document.getElementById('jobsContainer');
    container.innerHTML = '';

    if (jobsArray.length === 0) {
        container.innerHTML = `<p style="color: var(--text-muted); text-align:center;">No jobs match your query.</p>`;
        return;
    }

    jobsArray.forEach(job => {
        let match = state.currentUser && state.currentUser.role === 'student' ? calculateMatchPercentage(job, state.currentUser) : null;
        container.appendChild(createJobCard(job, match));
    });
}

function calculateMatchPercentage(job, user) {
    if (!user.skills || user.skills.length === 0) return 0;

    let required = job.skills;
    let matching = required.filter(skill => user.skills.includes(skill));
    return Math.floor((matching.length / required.length) * 100);
}

function createJobCard(job, match) {
    const div = document.createElement('div');

    let matchHtml = '';
    if (match !== null) {
        const isRecommended = match >= 60;
        matchHtml = `
            <div class="job-match-score">Match: ${match}%</div>
            ${isRecommended ? '<span class="badge badge-recommended">Recommended</span>' : ''}
        `;
    }

    let actionsHtml = '';
    if (state.currentUser && state.currentUser.role === 'student') {
        let isSaved = state.currentUser.savedJobs && state.currentUser.savedJobs.includes(job.id);
        let hasApplied = state.currentUser.appliedJobs && state.currentUser.appliedJobs.includes(job.id);

        let savedBtnText = isSaved ? '❤️ Unsave' : '🤍 Save';
        let applyBtnText = hasApplied ? 'Applied' : 'Apply Now';

        actionsHtml = `
            <button onclick="toggleSave(${job.id})" class="btn-secondary">${savedBtnText}</button>
            <button onclick="applyForJob(${job.id})" class="btn-primary" ${hasApplied ? 'disabled' : ''}>${applyBtnText}</button>
        `;
    } else if (state.currentUser && state.currentUser.role === 'company' && job.companyId === state.currentUser.id) {
        actionsHtml = `
            <button onclick="deleteJob(${job.id})" class="btn-secondary" style="border-color: var(--danger); color: var(--danger);">Delete</button>
        `;
    }

    div.className = `job-card ${match >= 60 ? 'recommended' : ''}`;
    div.innerHTML = `
        <div class="job-card-header">
            <h4>${job.title}</h4>
            ${matchHtml}
        </div>
        <div class="company-name">🏢 ${job.companyName}</div>
        <p class="job-desc">${job.description}</p>
        
        <div class="skills-wrapper">
            ${job.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}
        </div>
        <div class="job-actions">
            ${actionsHtml}
        </div>
    `;

    return div;
}

function filterJobs() {
    const searchVal = document.getElementById('searchJobs').value.toLowerCase();
    const filterSkillsVal = document.getElementById('filterSkills').value.toLowerCase();

    const filtered = state.jobs.filter(job => {
        const matchesTitle = job.title.toLowerCase().includes(searchVal);
        const matchesSkill = filterSkillsVal === '' || job.skills.some(s => s.toLowerCase().includes(filterSkillsVal));
        return matchesTitle && matchesSkill;
    });

    renderJobCards(filtered);
}

function toggleSave(jobId) {
    if (!state.currentUser.savedJobs) state.currentUser.savedJobs = [];

    const index = state.currentUser.savedJobs.indexOf(jobId);
    if (index > -1) {
        state.currentUser.savedJobs.splice(index, 1);
        alert("Job unsaved from favorites.");
    } else {
        state.currentUser.savedJobs.push(jobId);
        alert("Job added to favorites!");
    }

    saveData();
    loadJobs();
}

let activeJobId = null;

function applyForJob(jobId) {
    const job = state.jobs.find(j => j.id === jobId);
    if (!job) return;

    if (job.testQuestion) {
        activeJobId = jobId;
        document.getElementById('modalTestQuestion').innerText = job.testQuestion;
        document.getElementById('testModal').style.display = 'flex';
    } else {
        finalizeApplication(jobId, "");
    }
}

function finalizeApplication(jobId, answersText) {
    const job = state.jobs.find(j => j.id === jobId);
    if (job) {
        if (!job.applicants) job.applicants = [];

        job.applicants.push({
            studentId: state.currentUser.id,
            studentName: state.currentUser.name,
            answers: answersText
        });

        if (!state.currentUser.appliedJobs) state.currentUser.appliedJobs = [];
        state.currentUser.appliedJobs.push(jobId);

        saveData();
        alert("🎉 Application submitted successfully!");
        loadJobs();
        closeModal();
    }
}

document.getElementById('testForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const answer = document.getElementById('modalAnswer').value;
    if (activeJobId) {
        finalizeApplication(activeJobId, answer);
    }
});

function closeModal() {
    document.getElementById('testModal').style.display = 'none';
    activeJobId = null;
}

function deleteJob(jobId) {
    const index = state.jobs.findIndex(j => j.id === jobId);
    if (index > -1) {
        state.jobs.splice(index, 1);
        saveData();
        alert("Job deleted.");
        loadDashboard();
    }
}
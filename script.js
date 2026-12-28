const usernameInput = document.getElementById("usernameInput");
const searchButton = document.getElementById("searchButton");
const loadingMessage = document.getElementById("loadingMessage");
const errorMessage = document.getElementById("errorMessage");
const profileCard = document.getElementById("profileCard");
const avatar = document.getElementById("avatar");
const name = document.getElementById("name");
const bio = document.getElementById("bio");
const joinDate = document.getElementById("joinDate");
const portfolioLink = document.getElementById("portfolioLink");
const repoSection = document.getElementById("repoSection");
const repoList = document.getElementById("repoList");
const totalStars = document.getElementById("totalStars");
searchButton.addEventListener("click", getUser);
function formatDate(dateString) {
    const date = new Date(dateString);

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}
async function loadRepositories(reposUrl) {
    try {
        const repoResponse = await fetch(reposUrl);

        if (!repoResponse.ok) {
            throw new Error("Unable to fetch repositories");
        }
        const repos = await repoResponse.json();
        const starCount = repos.reduce((total, repo) => {
        return total + repo.stargazers_count;
         }, 0);
        totalStars.textContent = `Total Stars: ${starCount} ⭐`;
        repos.sort((a, b) =>
            new Date(b.updated_at) - new Date(a.updated_at)
        );
        const latestRepos = repos.slice(0, 5);
        repoList.innerHTML = "";

        if (latestRepos.length === 0) {
            repoList.textContent = "No public repositories found.";
        }

        latestRepos.forEach(repo => {
            const repoItem = document.createElement("div");
            repoItem.className = "repo-item";

            const repoLink = document.createElement("a");
            repoLink.textContent = repo.name;
            repoLink.href = repo.html_url;
            repoLink.target = "_blank";
            repoLink.rel = "noopener noreferrer";

            const updateDate = document.createElement("p");
            updateDate.textContent =
                "Last updated: " + formatDate(repo.updated_at);

            repoItem.appendChild(repoLink);
            repoItem.appendChild(updateDate);

            repoList.appendChild(repoItem);
        });

        repoSection.classList.remove("hidden");

    } catch (error) {
        repoList.textContent = error.message;
        repoSection.classList.remove("hidden");
    }
}

async function getUser() {

    const username = usernameInput.value.trim();
    repoSection.classList.add("hidden");
    repoList.innerHTML = "";

    if (username === "") {
        errorMessage.textContent = "Please enter a username";
        errorMessage.classList.remove("hidden");
        return;
    }

    try {
        loadingMessage.classList.remove("hidden");
        errorMessage.classList.add("hidden");
        profileCard.classList.add("hidden");
        const response = await fetch(
            `https://api.github.com/users/${encodeURIComponent(username)}`
        );

        if (response.status === 404) {
            throw new Error("User Not Found (404)");
        }

        if (!response.ok) {
            throw new Error(`Request failed: ${response.status}`);
        }

       const data = await response.json();
        avatar.src = data.avatar_url;
        name.textContent = data.name || data.login;
        bio.textContent = data.bio || "No bio available";
        joinDate.textContent = formatDate(data.created_at);
        if (data.blog) {
            portfolioLink.href = data.blog.startsWith("http")
            ? data.blog
            :`https://${data.blog}`;
            portfolioLink.textContent = "Visit website";
        } else {
            portfolioLink.removeAttribute("href");
            portfolioLink.textContent = "Not provided";
        }
        profileCard.classList.remove("hidden");
        await loadRepositories(data.repos_url);

    } catch (error) {
        errorMessage.textContent = error.message;
        errorMessage.classList.remove("hidden");

    } finally {
        loadingMessage.classList.add("hidden");
    }
}

const API_URL = "https://afrigo-backend-4pgm.onrender.com/api/projects";

// GET HTML ELEMENTS
const featuredProjectsContainer = document.getElementById("featured-projects");
const projectMessage = document.getElementById("projects-message");
const filterButtons = document.querySelectorAll(".our-work-btns button");

// STORE PROJECTS
let allProjects = [];
let activeFilter = "all";

// CONVERT PROJECT CATEGORY TO FILTER VALUE
function getProjectFilterCategory(category) {
  const value = category.toLowerCase();

  if (value.includes("solar")) return "solar";
  if (value.includes("electrical")) return "electrical";
  if (value.includes("pop") || value.includes("finishing")) return "pop";
  if (value.includes("fire alarm")) return "fire-alarm";

  return "other";
}

// DISPLAY PROJECTS
function displayProjects(projects) {
  featuredProjectsContainer.innerHTML = "";

  if (projects.length === 0) {
    featuredProjectsContainer.innerHTML =
      "<p id='projects-message'>No projects available in this category.</p>";
    return;
  }

  projects.forEach((project) => {
    const projectCard = document.createElement("div");

    projectCard.classList.add("project-card");

    // GET THE LATEST PROJECT IMAGE
    const latestImage = project.images?.[project.images.length - 1]?.url;

    // PROJECT CATEGORY
    const category = document.createElement("span");
    category.classList.add("project-category");
    category.textContent = project.category || "Project";

    // PROJECT IMAGE
    if (latestImage) {
      const image = document.createElement("img");
      image.src = latestImage;
      image.alt = project.title || "Afrigo project";
      image.loading = "lazy";

      projectCard.appendChild(image);
    }

    // PROJECT TITLE
    const title = document.createElement("h4");
    title.textContent = project.title || "Untitled Project";

    // PROJECT DESCRIPTION
    const description = document.createElement("p");
    description.textContent =
      project.description || "No project description available.";

    // ADD ELEMENTS TO PROJECT CARD
    projectCard.appendChild(category);
    projectCard.appendChild(title);
    projectCard.appendChild(description);

    featuredProjectsContainer.appendChild(projectCard);
  });
}

// FILTER PROJECTS
function filterProjects() {
  let filteredProjects = allProjects;

  if (activeFilter !== "all") {
    filteredProjects = allProjects.filter((project) => {
      return getProjectFilterCategory(project.category || "") === activeFilter;
    });
  }

  displayProjects(filteredProjects);
}

// FETCH PUBLISHED PROJECTS FROM BACKEND
async function loadFeaturedProjects() {
  try {
    const response = await fetch(API_URL);

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load projects.");
    }

    allProjects = data.projects || [];

    filterProjects();
  } catch (error) {
    console.error("Featured projects error:", error);

    featuredProjectsContainer.innerHTML =
      "<p id='projects-message'>Unable to load projects. Please try again later.</p>";
  }
}

// FILTER BUTTON EVENTS
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((item) => item.classList.remove("active"));

    button.classList.add("active");

    activeFilter = button.dataset.filter;

    filterProjects();
  });
});

// LOAD PROJECTS WHEN PAGE OPENS
loadFeaturedProjects();

// ===================================
// CLIENT REVIEWS
// ===================================

const reviewsContainer = document.getElementById("approved-reviews");

async function loadApprovedReviews() {
  if (!reviewsContainer) return;

  try {
    const response = await fetch(
      "https://afrigo-backend-4pgm.onrender.com/api/reviews",
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Unable to load reviews.");
    }

    const reviews = result.data || [];

    // NO APPROVED REVIEWS
    if (reviews.length === 0) {
      reviewsContainer.innerHTML = `
    <h4>No approved reviews yet</h4>
    <p>
      Approved client reviews will be displayed here.
      If you have worked with Afrigo, you can be the first to leave one.
    </p>
  `;
      return;
    }

    // DISPLAY APPROVED REVIEWS
    reviewsContainer.innerHTML = "";

    reviews.forEach((review) => {
      const reviewCard = document.createElement("div");
      reviewCard.classList.add("review-card");

      // STAR RATING
      const stars = document.createElement("div");
      stars.classList.add("review-stars");
      stars.textContent =
        "★".repeat(review.rating) + "☆".repeat(5 - review.rating);

      // REVIEW TEXT
      const reviewText = document.createElement("p");
      reviewText.classList.add("review-text");
      reviewText.textContent = review.review;

      // CLIENT NAME
      const reviewName = document.createElement("h4");
      reviewName.classList.add("review-name");
      reviewName.textContent = review.fullName;

      // CLIENT DETAILS
      const reviewDetails = document.createElement("p");
      reviewDetails.classList.add("review-details");

      const details = [review.organisation, review.serviceUsed].filter(Boolean);

      reviewDetails.textContent = details.join(" | ");

      // BUILD REVIEW CARD
      reviewCard.appendChild(stars);
      reviewCard.appendChild(reviewText);
      reviewCard.appendChild(reviewName);
      reviewCard.appendChild(reviewDetails);

      reviewsContainer.appendChild(reviewCard);
    });
  } catch (error) {
    console.error("Client reviews error:", error);

    reviewsContainer.innerHTML = `
  <p>Unable to load client reviews. Please try again later.</p>
`;
  }
}

// LOAD APPROVED REVIEWS WHEN HOMEPAGE OPENS
if (reviewsContainer) {
  loadApprovedReviews();
}

// const reviewsContainer = document.getElementById("approved-reviews");

// async function loadApprovedReviews() {
//   try {
//     const response = await fetch(
//       "https://afrigo-backend-4pgm.onrender.com/api/reviews",
//     );

//     const result = await response.json();

//     if (!response.ok) {
//       throw new Error(result.message || "Unable to load reviews.");
//     }

//     const reviews = result.data || [];

//     // CHECK IF THERE ARE APPROVED REVIEWS
//     if (reviews.length === 0) {
//       reviewsContainer.innerHTML = `
// <h4>No approved reviews yet</h4>
// <p>
// Approved client reviews will be displayed here.
// If you have worked with Afrigo, you can be the first to leave one.
// </p>
// `;
//       return;
//     }

//     // DISPLAY APPROVED REVIEWS
//     reviewsContainer.classList.add("has-reviews");
//     reviewsContainer.innerHTML = "";

//     reviews.forEach((review) => {
//       const reviewCard = document.createElement("div");
//       reviewCard.classList.add("review-card");

//       // CREATE STAR RATING
//       const stars = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);

//       reviewCard.innerHTML = `
// <div class="review-stars">${stars}</div>

// <p class="review-text"></p>

// <h4 class="review-name"></h4>

// <p class="review-details"></p>
// `;

//       // INSERT TEXT SAFELY
//       reviewCard.querySelector(".review-text").textContent = review.review;

//       reviewCard.querySelector(".review-name").textContent = review.fullName;

//       const details = [review.organisation, review.serviceUsed].filter(Boolean);

//       reviewCard.querySelector(".review-details").textContent =
//         details.join(" | ");

//       reviewsContainer.appendChild(reviewCard);
//     });
//   } catch (error) {
//     console.error("Client reviews error:", error);

//     reviewsContainer.innerHTML = `
// <p>Unable to load client reviews. Please try again later.</p>
// `;
//   }
// }

// // LOAD REVIEWS WHEN HOMEPAGE OPENS
// if (reviewsContainer) {
//   loadApprovedReviews();
// }

// ===================================
// CLIENT REVIEW SUBMISSION
// ===================================

const reviewForm = document.getElementById("review-form");

if (reviewForm) {
  const submitButton = document.getElementById("submit-review-btn");
  const formMessage = document.getElementById("review-form-message");

  reviewForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    // COLLECT FORM DATA
    const formData = new FormData(reviewForm);

    const reviewData = {
      fullName: formData.get("fullName").trim(),
      organisation: formData.get("organisation").trim(),
      serviceUsed: formData.get("serviceUsed"),
      rating: Number(formData.get("rating")),
      review: formData.get("review").trim(),
    };

    // DISABLE BUTTON WHILE SUBMITTING
    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    formMessage.textContent = "";
    formMessage.className = "";

    try {
      const response = await fetch(
        "https://afrigo-backend-4pgm.onrender.com/api/reviews",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(reviewData),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to submit your review.");
      }

      // SUCCESS MESSAGE
      // // To fix href location issues
      // console.log("INDEX PAGE:", window.location.href);
      // console.log(
      //   "RECEIPT PATH:",
      //   new URL("./receipt.html", window.location.href).href,
      // );
      // console.log("SCRIPT LOCATION:", document.currentScript?.src);
      window.location.href = "./receipt.html";

      // RESET FORM
      reviewForm.reset();
    } catch (error) {
      console.error("Review submission error:", error);

      formMessage.textContent =
        error.message || "Something went wrong. Please try again.";

      formMessage.className = "error-message";
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Submit review";
    }
  });
}

// ===================================
// REVIEW FORM BACK BUTTON
// ===================================

const backButton = document.getElementById("back-button");

if (backButton) {
  backButton.addEventListener("click", () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = "../index.html";
    }
  });
}

// ===================================
// RECEIPT PAGE CLOSE BUTTON
// ===================================

const closeReceipt = document.getElementById("close-receipt");

if (closeReceipt) {
  closeReceipt.addEventListener("click", () => {
    window.location.href = "../index.html";
  });
}

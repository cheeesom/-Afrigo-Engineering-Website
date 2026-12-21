// ADMIN LOGIN
console.log("Afrigo admin.js is connected");
const loginForm = document.getElementById("signin-form");

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    // To fix href location issues
    console.log("LOGIN PAGE:", window.location.href);
    console.log(
      "DASHBOARD PATH:",
      new URL("./dashboard.html", window.location.href).href,
    );
    console.log("SCRIPT LOCATION:", document.currentScript?.src);

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
      const response = await fetch(
        "https://afrigo-backend-4pgm.onrender.com//api/admin/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        },
      );

      const data = await response.json();
      console.log("Backend status:", response.status);
      console.log("Backend response:", data);

      if (!response.ok) {
        alert(data.message);
        return;
      }

      // Store the JWT token
      sessionStorage.setItem("adminToken", data.token);

      // Store admin details
      sessionStorage.setItem("adminDetails", JSON.stringify(data.admin));

      alert("Login successful!");

      // Redirect to admin dashboard
      console.log("login successful, redirecting now");
      window.location.href = "../adminPages/dashboard.html";
    } catch (error) {
      console.error("Login error:", error);
      alert("Unable to connect to the server. Please try again.");
    }
  });
}

// PROTECT ADMIN DASHBOARD

const adminToken = sessionStorage.getItem("adminToken");

const isDashboardPage = window.location.pathname.includes("dashboard.html");

if (isDashboardPage && !adminToken) {
  alert("Please log in to access the admin dashboard.");
  window.location.href = "login.html";
}

// ADMIN LOGOUT

const logoutButton = document.querySelector(".logout-link");

if (logoutButton) {
  logoutButton.addEventListener("click", (event) => {
    event.preventDefault();

    // Remove stored admin credentials
    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("adminDetails");

    // Redirect to login page
    window.location.href = "login.html";
  });
}

// DISPLAY ADMIN NAME

const adminDetails = JSON.parse(sessionStorage.getItem("adminDetails"));

const welcomeMessage = document.getElementById("welcome-message");

if (welcomeMessage && adminDetails) {
  welcomeMessage.textContent = `Welcome back, ${adminDetails.name}!`;
}

// ==================================
// ADMIN PROFILE PHOTO
// ==================================

const adminProfile = document.getElementById("admin-profile");
const adminProfileInput = document.getElementById("admin-profile-input");
const adminProfileImage = document.getElementById("admin-profile-image");
const adminProfileIcon = document.getElementById("admin-profile-icon");

// DISPLAY PROFILE IMAGE
const displayProfileImage = (imageUrl) => {
  if (!adminProfileImage || !adminProfileIcon) return;

  if (imageUrl) {
    adminProfileImage.src = imageUrl;
    adminProfileImage.style.display = "block";
    adminProfileIcon.style.display = "none";
  } else {
    adminProfileImage.style.display = "none";
    adminProfileIcon.style.display = "block";
  }
};

// FETCH ADMIN PROFILE
const loadAdminProfile = async () => {
  const token = sessionStorage.getItem("adminToken");

  if (!token || !adminProfile) return;

  try {
    const response = await fetch(
      "https://afrigo-backend-4pgm.onrender.com//api/admin/profile",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load admin profile.");
    }

    displayProfileImage(data.admin.profileImage);

    // Update stored admin details
    const currentDetails = JSON.parse(
      sessionStorage.getItem("adminDetails") || "{}",
    );

    sessionStorage.setItem(
      "adminDetails",
      JSON.stringify({
        ...currentDetails,
        ...data.admin,
      }),
    );
  } catch (error) {
    console.error("Admin profile loading error:", error);
  }
};

// OPEN IMAGE SELECTOR
if (adminProfile && adminProfileInput) {
  adminProfile.addEventListener("click", () => {
    adminProfileInput.click();
  });

  adminProfile.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      adminProfileInput.click();
    }
  });
}

// UPLOAD PROFILE IMAGE
if (adminProfileInput) {
  adminProfileInput.addEventListener("change", async () => {
    const file = adminProfileInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      adminProfileInput.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size cannot exceed 5MB.");
      adminProfileInput.value = "";
      return;
    }

    const token = sessionStorage.getItem("adminToken");

    // Preserve previous image in case upload fails
    const previousImage = adminProfileImage.src;
    const previousDisplay = adminProfileImage.style.display;
    const previousIconDisplay = adminProfileIcon.style.display;

    // Show selected image immediately
    const previewUrl = URL.createObjectURL(file);

    displayProfileImage(previewUrl);

    const formData = new FormData();
    formData.append("profileImage", file);

    try {
      const response = await fetch(
        "https://afrigo-backend-4pgm.onrender.com//api/admin/profile",
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update profile photo.");
      }

      // Display permanent Cloudinary image
      displayProfileImage(data.admin.profileImage);

      // Update session storage
      const currentDetails = JSON.parse(
        sessionStorage.getItem("adminDetails") || "{}",
      );

      sessionStorage.setItem(
        "adminDetails",
        JSON.stringify({
          ...currentDetails,
          ...data.admin,
        }),
      );

      alert("Profile photo updated successfully!");
    } catch (error) {
      console.error("Profile photo upload error:", error);

      // Restore previous image
      adminProfileImage.src = previousImage;
      adminProfileImage.style.display = previousDisplay;
      adminProfileIcon.style.display = previousIconDisplay;

      alert(error.message);
    } finally {
      URL.revokeObjectURL(previewUrl);
      adminProfileInput.value = "";
    }
  });
}

// LOAD PROFILE WHEN DASHBOARD OPENS
loadAdminProfile();

// DASHBOARD STATISTICS

async function loadDashboardStats() {
  const token = sessionStorage.getItem("adminToken");

  try {
    // Fetch projects
    const projectResponse = await fetch(
      "https://afrigo-backend-4pgm.onrender.com//api/projects/admin",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const projectData = await projectResponse.json();

    // Fetch all reviews
    const reviewResponse = await fetch(
      "https://afrigo-backend-4pgm.onrender.com//api/admin/reviews",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const reviewData = await reviewResponse.json();

    // Fetch pending reviews
    const pendingResponse = await fetch(
      "https://afrigo-backend-4pgm.onrender.com//api/admin/reviews/pending",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const pendingData = await pendingResponse.json();

    // Check API responses
    if (!projectResponse.ok || !reviewResponse.ok || !pendingResponse.ok) {
      throw new Error("Unable to load dashboard statistics.");
    }

    // Calculate project statistics
    const publishedProjects = projectData.projects.filter(
      (project) => project.isPublished === true,
    ).length;

    const unpublishedProjects = projectData.projects.filter(
      (project) => project.isPublished === false,
    ).length;

    // Calculate approved reviews
    const approvedReviews = reviewData.reviews.filter(
      (review) => review.status === "approved",
    ).length;

    // Update dashboard cards
    document.getElementById("published-count").textContent = publishedProjects;

    document.getElementById("unpublished-count").textContent =
      unpublishedProjects;

    document.getElementById("pending-reviews-count").textContent =
      pendingData.count;

    document.getElementById("approved-reviews-count").textContent =
      approvedReviews;
  } catch (error) {
    console.error("Dashboard statistics error:", error);
  }
}

// Run dashboard statistics
if (window.location.pathname.includes("dashboard.html")) {
  loadDashboardStats();
}

// ==================================
// ADD PROJECT
// ==================================

const addProjectForm = document.getElementById("add-project-form");

if (addProjectForm) {
  const projectImageInput = document.getElementById("project-images");
  const addImagePreview = document.getElementById("add-image-preview");

  let previewUrls = [];

  // IMAGE PREVIEW
  if (projectImageInput && addImagePreview) {
    projectImageInput.addEventListener("change", () => {
      // Clear previous previews
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
      previewUrls = [];

      addImagePreview.innerHTML = "";

      const selectedFiles = Array.from(projectImageInput.files);

      selectedFiles.forEach((file) => {
        if (!file.type.startsWith("image/")) return;

        const imageUrl = URL.createObjectURL(file);
        previewUrls.push(imageUrl);

        const img = document.createElement("img");

        img.src = imageUrl;
        img.alt = "Project image preview";

        addImagePreview.appendChild(img);
      });

      console.log("Add project images selected:", selectedFiles);
    });
  }

  // SUBMIT ADD PROJECT
  addProjectForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const token = sessionStorage.getItem("adminToken");
    const formData = new FormData(addProjectForm);

    try {
      const response = await fetch(
        "https://afrigo-backend-4pgm.onrender.com//api/projects",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to create project.");
        return;
      }

      alert("Project created successfully!");

      previewUrls.forEach((url) => URL.revokeObjectURL(url));

      addProjectForm.reset();
      addImagePreview.innerHTML = "";

      window.location.href = "dashboard.html";
    } catch (error) {
      console.error("Add project error:", error);
      alert("Unable to connect to the server. Please try again.");
    }
  });
}

// // ADD PROJECT

// const addProjectForm = document.getElementById("add-project-form");

// if (addProjectForm) {
//   // IMAGE PREVIEW ELEMENTS
//   const projectImageInput = document.getElementById("project-images");
//   const addImagePreview = document.getElementById("add-image-preview");

//   // INSTANT IMAGE PREVIEW
//   if (projectImageInput && addImagePreview) {
//     projectImageInput.addEventListener("change", () => {
//       // Clear previous previews
//       addImagePreview.innerHTML = "";

//       const selectedFiles = Array.from(projectImageInput.files);

//       selectedFiles.forEach((file) => {
//         const img = document.createElement("img");

//         img.src = URL.createObjectURL(file);
//         img.alt = "Project image preview";

//         addImagePreview.appendChild(img);
//       });

//       console.log("Add project images selected:", selectedFiles);
//     });
//   } else {
//     console.error("Add Project image input or preview container not found.");
//   }

//   // SUBMIT ADD PROJECT FORM
//   addProjectForm.addEventListener("submit", async (event) => {
//     event.preventDefault();

//     const token = sessionStorage.getItem("adminToken");

//     const formData = new FormData(addProjectForm);

//     try {
//       const response = await fetch("https://afrigo-backend-4pgm.onrender.com//api/projects", {
//         method: "POST",
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//         body: formData,
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         alert(data.message || "Unable to create project.");
//         return;
//       }

//       alert("Project created successfully!");

//       addProjectForm.reset();
//       addImagePreview.innerHTML = "";

//       window.location.href = "dashboard.html";
//     } catch (error) {
//       console.error("Add project error:", error);
//       alert("Unable to connect to the server. Please try again.");
//     }
//   });
// }

// // ADD PROJECT
// const addProjectForm = document.getElementById("add-project-form");

// if (addProjectForm) {
//   // ADD PROJECT IMAGE PREVIEW

//   const projectImageInput = document.getElementById("project-images");
//   const addImagePreview = document.getElementById("add-image-preview");

//   projectImageInput.addEventListener("change", () => {
//     addImagePreview.innerHTML = "";

//     const selectedFiles = Array.from(projectImageInput.files);

//     selectedFiles.forEach((file) => {
//       const img = document.createElement("img");

//       img.src = URL.createObjectURL(file);
//       img.alt = "Project image preview";

//       addImagePreview.appendChild(img);
//     });
//   });

//   addProjectForm.addEventListener("submit", async (event) => {
//     event.preventDefault();

//     // Get admin token
//     const token = sessionStorage.getItem("adminToken");

//     // Collect form data
//     const formData = new FormData(addProjectForm);

//     try {
//       const response = await fetch("https://afrigo-backend-4pgm.onrender.com//api/projects", {
//         method: "POST",
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//         body: formData,
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         alert(data.message || "Unable to create project.");
//         return;
//       }

//       alert("Project created successfully!");

//       addProjectForm.reset();

//       window.location.href = "dashboard.html";
//     } catch (error) {
//       console.error("Add project error:", error);
//       alert("Unable to connect to the server. Please try again.");
//     }
//   });
// }

// LOAD ALL PROJECTS IN ADMIN DASHBOARD

const projectsList = document.getElementById("projects-list");

const loadProjects = async () => {
  if (!projectsList) return;

  const token = sessionStorage.getItem("adminToken");

  try {
    const response = await fetch(
      "https://afrigo-backend-4pgm.onrender.com//api/projects/admin",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load projects.");
    }

    projectsList.innerHTML = "";

    if (data.projects.length === 0) {
      projectsList.innerHTML = `
    <tr>
      <td colspan="8">No projects have been added yet.</td>
    </tr>
  `;
      return;
    }

    data.projects.forEach((project) => {
      const row = document.createElement("tr");

      // Project image
      const imageCell = document.createElement("td");
      const image = document.createElement("img");

      // console.log("Image input found:", imageInput);

      // imageInput.addEventListener("change", () => {
      //   console.log("Image selected:", imageInput.files);
      // });

      // image.src = project.images?.[0]?.url || "";

      image.src = project.images?.[project.images.length - 1]?.url || "";

      image.alt = project.title;
      imageCell.appendChild(image);

      // Project title
      const titleCell = document.createElement("td");
      titleCell.textContent = project.title;

      // Category
      const categoryCell = document.createElement("td");
      categoryCell.textContent = project.category;

      // Location
      const locationCell = document.createElement("td");
      locationCell.textContent = project.location;

      // Publication status
      const statusCell = document.createElement("td");
      statusCell.textContent = project.isPublished
        ? "Published"
        : "Unpublished";

      // Date added
      const dateCell = document.createElement("td");
      dateCell.textContent = project.createdAt
        ? new Date(project.createdAt).toLocaleDateString()
        : "N/A";

      // ACTION BUTTONS
      const actionsCell = document.createElement("td");
      actionsCell.classList.add("project-actions");

      // Edit button
      const editLink = document.createElement("a");

      editLink.href = `editProject.html?id=${project._id}`;
      editLink.textContent = "Edit";
      editLink.classList.add("action-btn", "edit-btn");

      // Publish / Unpublish button
      const publishBtn = document.createElement("button");

      publishBtn.type = "button";
      publishBtn.textContent = project.isPublished ? "Unpublish" : "Publish";
      publishBtn.classList.add("action-btn", "publish-btn");
      publishBtn.dataset.id = project._id;

      // PUBLISH / UNPUBLISH PROJECT

      publishBtn.addEventListener("click", async () => {
        const token = sessionStorage.getItem("adminToken");
        const action = project.isPublished ? "unpublish" : "publish";

        const confirmed = confirm(
          `Are you sure you want to ${action} this project?`,
        );

        if (!confirmed) return;

        try {
          publishBtn.disabled = true;

          const response = await fetch(
            `https://afrigo-backend-4pgm.onrender.com//api/projects/${project._id}/${action}`,
            {
              method: "PATCH",
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.message || `Unable to ${action} project.`);
          }

          alert(data.message);

          // Refresh projects and dashboard statistics
          await loadProjects();
          await loadDashboardStats();
        } catch (error) {
          console.error("Project status error:", error);
          alert(error.message);
        } finally {
          publishBtn.disabled = false;
        }
      });

      // Delete button
      const deleteBtn = document.createElement("button");

      deleteBtn.type = "button";
      deleteBtn.textContent = "Delete";
      deleteBtn.classList.add("action-btn", "delete-btn");

      // DELETE PROJECT

      deleteBtn.addEventListener("click", async () => {
        const token = sessionStorage.getItem("adminToken");

        const confirmed = confirm(
          "Are you sure you want to delete this project? This action cannot be undone.",
        );

        if (!confirmed) return;

        try {
          deleteBtn.disabled = true;

          const response = await fetch(
            `https://afrigo-backend-4pgm.onrender.com//api/projects/${project._id}`,
            {
              method: "DELETE",
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.message || "Unable to delete project.");
          }

          alert("Project deleted successfully!");

          await loadProjects();
          await loadDashboardStats();
        } catch (error) {
          console.error("Delete project error:", error);
          alert(error.message);
        } finally {
          deleteBtn.disabled = false;
        }
      });

      // Add buttons to actions cell
      actionsCell.append(editLink, publishBtn, deleteBtn);

      row.append(
        imageCell,
        titleCell,
        categoryCell,
        locationCell,
        statusCell,
        dateCell,
        actionsCell,
      );

      projectsList.appendChild(row);
    });
  } catch (error) {
    console.error("Projects loading error:", error);

    projectsList.innerHTML = `
  <tr>
    <td colspan="8">Unable to load projects. Please try again.</td>
  </tr>
`;
  }
};

loadProjects();

// PROJECT SEARCH, STATUS AND CATEGORY FILTERS

const projectSearch = document.getElementById("project-search");
const statusFilter = document.getElementById("status-filter");
const categoryFilter = document.getElementById("category-filter");

const applyProjectFilters = () => {
  const searchValue = projectSearch?.value.toLowerCase().trim() || "";
  const selectedStatus = statusFilter?.value.toLowerCase() || "";
  const selectedCategory = categoryFilter?.value.toLowerCase() || "";

  const projectRows = projectsList.querySelectorAll("tr");

  projectRows.forEach((row) => {
    const title = row.cells[1]?.textContent.toLowerCase() || "";
    const category = row.cells[2]?.textContent.toLowerCase() || "";
    const location = row.cells[3]?.textContent.toLowerCase() || "";
    const status = row.cells[4]?.textContent.toLowerCase() || "";

    const matchesSearch =
      title.includes(searchValue) ||
      category.includes(searchValue) ||
      location.includes(searchValue);

    const matchesStatus = selectedStatus === "" || status === selectedStatus;

    const matchesCategory =
      selectedCategory === "" || category === selectedCategory;

    row.style.display =
      matchesSearch && matchesStatus && matchesCategory ? "" : "none";
  });
};

projectSearch?.addEventListener("input", applyProjectFilters);
statusFilter?.addEventListener("change", applyProjectFilters);
categoryFilter?.addEventListener("change", applyProjectFilters);

// EDIT PROJECT - LOAD EXISTING DETAILS

const editProjectForm = document.getElementById("edit-project-form");

if (editProjectForm) {
  const params = new URLSearchParams(window.location.search);
  const projectId = params.get("id");

  const token = sessionStorage.getItem("adminToken");

  // FORM INPUTS
  const titleInput = document.getElementById("project-title");
  const descriptionInput = document.getElementById("project-description");
  const categoryInput = document.getElementById("project-category");
  const locationInput = document.getElementById("project-location");

  // IMAGE ELEMENTS
  const imageInput = document.getElementById("project-image");
  const currentImages = document.getElementById("current-project-images");
  const newImagePreview = document.getElementById("new-image-preview");

  // LOAD PROJECT DETAILS

  const loadProjectDetails = async () => {
    if (!projectId) {
      alert("No project selected.");
      window.location.href = "dashboard.html";
      return;
    }

    try {
      const response = await fetch(
        "https://afrigo-backend-4pgm.onrender.com//api/projects/admin",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load project.");
      }

      const project = data.projects.find((item) => item._id === projectId);

      if (!project) {
        throw new Error("Project not found.");
      }

      // POPULATE FORM FIELDS

      titleInput.value = project.title;
      descriptionInput.value = project.description;
      categoryInput.value = project.category;
      locationInput.value = project.location;

      // DISPLAY EXISTING PROJECT IMAGES

      currentImages.innerHTML = "";

      project.images.forEach((image) => {
        const img = document.createElement("img");

        img.src = image.url;
        img.alt = project.title;

        currentImages.appendChild(img);
      });
    } catch (error) {
      console.error("Load project details error:", error);
      alert(error.message);
    }
  };

  // LOAD PROJECT WHEN PAGE OPENS

  loadProjectDetails();

  // INSTANT IMAGE PREVIEW

  let editPreviewUrls = [];

  if (imageInput && newImagePreview) {
    imageInput.addEventListener("change", () => {
      // Clear previous previews
      editPreviewUrls.forEach((url) => URL.revokeObjectURL(url));
      editPreviewUrls = [];

      newImagePreview.innerHTML = "";

      const selectedFiles = Array.from(imageInput.files);

      selectedFiles.forEach((file) => {
        if (!file.type.startsWith("image/")) return;

        const imageUrl = URL.createObjectURL(file);
        editPreviewUrls.push(imageUrl);

        const img = document.createElement("img");

        img.src = imageUrl;
        img.alt = "New project image preview";

        newImagePreview.appendChild(img);
      });

      console.log("Edit project images selected:", selectedFiles);
    });
  } else {
    console.error("Edit project image input or preview container not found.");
  }

  // UPDATE PROJECT

  editProjectForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const token = sessionStorage.getItem("adminToken");

    const formData = new FormData(editProjectForm);

    try {
      const response = await fetch(
        `https://afrigo-backend-4pgm.onrender.com//api/projects/${projectId}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update project.");
      }

      alert("Project updated successfully!");

      window.location.href = "dashboard.html";
    } catch (error) {
      console.error("Update project error:", error);
      alert(error.message);
    }
  });
}

// ========================================
// REVIEW MANAGEMENT
// ========================================

const reviewList = document.getElementById("review-list");

if (reviewList) {
  const REVIEW_API =
    "https://afrigo-backend-4pgm.onrender.com//api/admin/reviews";

  const reviewTabs = document.querySelectorAll(".review-tab");

  const pendingCount = document.getElementById("pending-count");
  const approvedCount = document.getElementById("approved-count");
  const rejectedCount = document.getElementById("rejected-count");

  let allReviews = [];
  let activeReviewStatus = "pending";

  // GET ADMIN TOKEN
  const getReviewToken = () => {
    return sessionStorage.getItem("adminToken");
  };

  // ESCAPE HTML TO PREVENT HTML INJECTION
  const escapeReviewHTML = (value = "") => {
    return String(value).replace(/[&<>"']/g, (character) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };

      return entities[character];
    });
  };

  // FORMAT REVIEW DATE
  const formatReviewDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // FETCH ALL REVIEWS
  const fetchReviews = async () => {
    try {
      const token = getReviewToken();

      if (!token) {
        reviewList.innerHTML = `
<p class="empty-reviews">
Your admin session has expired. Please log in again.
</p>
`;
        return;
      }

      reviewList.innerHTML = `
<p class="empty-reviews">Loading reviews...</p>
`;

      const response = await fetch(REVIEW_API, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to retrieve reviews.");
      }

      allReviews = result.reviews || [];

      updateReviewCounts();
      renderReviews();
    } catch (error) {
      console.error("Fetch reviews error:", error);

      reviewList.innerHTML = `
<p class="empty-reviews">
${escapeReviewHTML(error.message)}
</p>
`;
    }
  };

  // UPDATE REVIEW COUNTS
  const updateReviewCounts = () => {
    const pending = allReviews.filter(
      (review) => review.status === "pending",
    ).length;

    const approved = allReviews.filter(
      (review) => review.status === "approved",
    ).length;

    const rejected = allReviews.filter(
      (review) => review.status === "rejected",
    ).length;

    if (pendingCount) pendingCount.textContent = pending;
    if (approvedCount) approvedCount.textContent = approved;
    if (rejectedCount) rejectedCount.textContent = rejected;
  };

  // GENERATE STAR RATING
  const generateStars = (rating) => {
    const validRating = Math.min(5, Math.max(0, Number(rating) || 0));

    return `
<div class="review-stars">
${Array.from(
  { length: 5 },
  (_, index) => `
<span class="${index < validRating ? "filled-star" : "empty-star"}">
★
</span>
`,
).join("")}
</div>
`;
  };

  // DISPLAY REVIEWS
  const renderReviews = () => {
    const filteredReviews = allReviews.filter(
      (review) => review.status === activeReviewStatus,
    );

    if (filteredReviews.length === 0) {
      reviewList.innerHTML = `
<div class="empty-reviews">
<p>No ${activeReviewStatus} reviews available.</p>
</div>
`;
      return;
    }

    reviewList.innerHTML = filteredReviews
      .map((review) => {
        const name = escapeReviewHTML(review.fullName);
        const organisation = escapeReviewHTML(review.organisation || "");
        const service = escapeReviewHTML(review.serviceUsed);
        const message = escapeReviewHTML(review.review);

        return `
<div class="review-card" data-id="${escapeReviewHTML(review._id)}">

<div class="review-card-header">

<div class="reviewer-info">
<div class="reviewer-avatar">
${name.charAt(0).toUpperCase()}
</div>

<div class="reviewer-details">
<h3>${name}</h3>

${organisation ? `<p>${organisation}</p>` : ""}
</div>
</div>

<span class="review-status ${review.status}">
${escapeReviewHTML(review.status)}
</span>

</div>

${generateStars(review.rating)}

<p class="review-message">
${message}
</p>

<div class="review-meta">
<span>${service}</span>
<span>${formatReviewDate(review.createdAt)}</span>
</div>

${
  review.status === "pending"
    ? `
<div class="review-actions">
<button
class="approve-btn"
data-action="approve"
data-id="${escapeReviewHTML(review._id)}"
>
Approve
</button>

<button
class="reject-btn"
data-action="reject"
data-id="${escapeReviewHTML(review._id)}"
>
Reject
</button>
</div>
`
    : ""
}

</div>
`;
      })
      .join("");
  };

  // SWITCH REVIEW TABS
  reviewTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      reviewTabs.forEach((item) => item.classList.remove("active"));

      tab.classList.add("active");

      activeReviewStatus = tab.dataset.status;

      renderReviews();
    });
  });

  // APPROVE OR REJECT REVIEW
  reviewList.addEventListener("click", async (event) => {
    const actionButton = event.target.closest("[data-action]");

    if (!actionButton) return;

    const action = actionButton.dataset.action;
    const reviewId = actionButton.dataset.id;

    if (!reviewId) return;

    const confirmation = confirm(
      action === "approve"
        ? "Are you sure you want to approve this review?"
        : "Are you sure you want to reject this review?",
    );

    if (!confirmation) return;

    try {
      const token = getReviewToken();

      if (!token) {
        throw new Error("Your admin session has expired.");
      }

      // PREVENT DOUBLE CLICKS
      actionButton.disabled = true;
      actionButton.textContent = "Processing...";

      const response = await fetch(`${REVIEW_API}/${reviewId}/${action}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update review.");
      }

      alert(result.message);

      // REFRESH REVIEWS AND COUNTS
      await fetchReviews();
    } catch (error) {
      console.error("Review action error:", error);

      alert(error.message);

      actionButton.disabled = false;
      actionButton.textContent = action === "approve" ? "Approve" : "Reject";
    }
  });

  // INITIALISE REVIEWS PAGE
  fetchReviews();
}

// ========================================
// ADMIN NOTIFICATIONS
// ========================================

const notificationBtn = document.getElementById("notification-btn");
const notificationBadge = document.getElementById("notification-badge");
const notificationDropdown = document.getElementById("notification-dropdown");
const notificationList = document.getElementById("notification-list");
const markAllReadBtn = document.getElementById("mark-all-read");

const NOTIFICATION_API =
  "https://afrigo-backend-4pgm.onrender.com//api/admin/notifications";

// Only run on pages containing the notification interface
if (
  notificationBtn &&
  notificationBadge &&
  notificationDropdown &&
  notificationList
) {
  // Escape text before inserting it into HTML
  const escapeNotificationHTML = (value = "") => {
    return String(value).replace(/[&<>"']/g, (character) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };

      return entities[character];
    });
  };

  // Format notification date
  const formatNotificationDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Get admin token
  const getNotificationToken = () => {
    return sessionStorage.getItem("adminToken");
  };

  // Fetch notifications from backend
  const loadNotifications = async () => {
    const token = getNotificationToken();

    if (!token) return;

    try {
      const response = await fetch(NOTIFICATION_API, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load notifications.");
      }

      // Update unread badge
      const unreadCount = data.unreadCount || 0;

      notificationBadge.textContent = unreadCount > 99 ? "99+" : unreadCount;

      notificationBadge.hidden = unreadCount === 0;

      // Display notifications
      if (!data.notifications || data.notifications.length === 0) {
        notificationList.innerHTML = `
<p class="notification-empty">
No notifications yet.
</p>
`;
        return;
      }

      notificationList.innerHTML = data.notifications
        .map((notification) => {
          const title = escapeNotificationHTML(notification.title);
          const message = escapeNotificationHTML(notification.message);
          const date = formatNotificationDate(notification.createdAt);

          return `
<div
class="notification-item ${notification.isRead ? "" : "unread"}"
data-notification-id="${escapeNotificationHTML(notification._id)}"
data-is-read="${notification.isRead}"
>
<h4>${title}</h4>
<p>${message}</p>
<small>${date}</small>
</div>
`;
        })
        .join("");
    } catch (error) {
      console.error("Notification loading error:", error);

      notificationList.innerHTML = `
<p class="notification-empty">
Unable to load notifications.
</p>
`;
    }
  };

  // Open and close notification dropdown
  notificationBtn.addEventListener("click", async (event) => {
    event.stopPropagation();

    notificationDropdown.hidden = !notificationDropdown.hidden;

    if (!notificationDropdown.hidden) {
      await loadNotifications();
    }
  });

  // Close dropdown when clicking outside
  document.addEventListener("click", (event) => {
    if (
      !notificationDropdown.contains(event.target) &&
      !notificationBtn.contains(event.target)
    ) {
      notificationDropdown.hidden = true;
    }
  });

  // Mark individual notification as read
  notificationList.addEventListener("click", async (event) => {
    const notificationItem = event.target.closest(".notification-item");

    if (!notificationItem) return;

    if (notificationItem.dataset.isRead === "true") return;

    const notificationId = notificationItem.dataset.notificationId;
    const token = getNotificationToken();

    try {
      const response = await fetch(
        `${NOTIFICATION_API}/${notificationId}/read`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to mark notification as read.");
      }

      await loadNotifications();
    } catch (error) {
      console.error("Mark notification as read error:", error);
    }
  });

  // Mark all notifications as read
  if (markAllReadBtn) {
    markAllReadBtn.addEventListener("click", async () => {
      const token = getNotificationToken();

      try {
        const response = await fetch(`${NOTIFICATION_API}/read-all`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to mark all as read.");
        }

        await loadNotifications();
      } catch (error) {
        console.error("Mark all notifications as read error:", error);
      }
    });
  }

  // Load notifications when dashboard opens
  loadNotifications();

  // Refresh notifications periodically
  setInterval(loadNotifications, 30000);
}

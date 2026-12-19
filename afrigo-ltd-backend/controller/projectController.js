import Project from "../model/projectModel.js";
import createNotification from "../utils/createNotification.js";
import cloudinary from "../configuration/cloudinary.js";

// Helper function: Upload images to Cloudinary
const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "afrigo-projects",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve({
          url: result.secure_url,
          public_id: result.public_id,
        });
      },
    );

    uploadStream.end(file.buffer);
  });
};

// Helper function: Delete images from Cloudinary
const deleteFromCloudinary = async (images) => {
  for (const image of images) {
    await cloudinary.uploader.destroy(image.public_id);
  }
};

// 1. CREATE PROJECT
export const createProject = async (req, res) => {
  let uploadedImages = [];

  try {
    const { title, description, category, location } = req.body;

    if (!title || !description || !category || !location) {
      return res.status(400).json({
        success: false,
        message: "Please provide title, description and category.",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please upload at least one project image.",
      });
    }

    for (const file of req.files) {
      const image = await uploadToCloudinary(file);
      uploadedImages.push(image);
    }

    const project = await Project.create({
      title,
      description,
      category,
      location,
      images: uploadedImages,
    });

    await createNotification({
      title: "New Project Added",
      message: `${title} was added to your projects.`,
      type: "project",
      entityId: project._id,
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully. Awaiting publication.",
      project,
    });
  } catch (error) {
    if (uploadedImages.length > 0) {
      await deleteFromCloudinary(uploadedImages).catch(console.error);
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. GET ALL PROJECTS (ADMIN)
export const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. GET PUBLISHED PROJECTS (PUBLIC)
export const getPublishedProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      isPublished: true,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. UPDATE PROJECT
export const updateProject = async (req, res) => {
  let uploadedImages = [];

  try {
    const { id } = req.params;
    const { title, description, category, location } = req.body;

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    if (title !== undefined) project.title = title;
    if (description !== undefined) project.description = description;
    if (category !== undefined) project.category = category;
    if (location !== undefined) project.location = location;

    // Replace existing images when new images are uploaded
    if (req.files && req.files.length > 0) {
      const oldImages = [...project.images];

      // Upload new images to Cloudinary
      for (const file of req.files) {
        const image = await uploadToCloudinary(file);
        uploadedImages.push(image);
      }

      // Replace old images with new images
      project.images = uploadedImages;

      await project.save();

      // Delete old images from Cloudinary after successful save
      await deleteFromCloudinary(oldImages).catch(console.error);
    } else {
      // Save other project details without changing existing images
      await project.save();
    }

    await createNotification({
      title: "Project Updated",
      message: `${project.title} was updated.`,
      type: "project",
      entityId: project._id,
    });

    return res.status(200).json({
      success: true,
      message: "Project updated successfully.",
      project,
    });
  } catch (error) {
    // Clean up newly uploaded images if the update fails
    if (uploadedImages.length > 0) {
      await deleteFromCloudinary(uploadedImages).catch(console.error);
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 5. PUBLISH PROJECT
export const publishProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    project.isPublished = true;
    await project.save();

    await createNotification({
      title: "Project Published",
      message: `${project.title} is now live on the website.`,
      type: "project",
      entityId: project._id,
    });

    return res.status(200).json({
      success: true,
      message: "Project published successfully.",
      project,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 6. UNPUBLISH PROJECT
export const unpublishProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    project.isPublished = false;
    await project.save();

    await createNotification({
      title: "Project Unpublished",
      message: `${project.title} has been taken down.`,
      type: "project",
      entityId: project._id,
    });

    return res.status(200).json({
      success: true,
      message: "Project unpublished successfully.",
      project,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 7. DELETE PROJECT
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    await deleteFromCloudinary(project.images);

    await Project.findByIdAndDelete(req.params.id);

    await createNotification({
      title: "Project Deleted",
      message: `${project.title} was deleted.`,
      type: "project",
      entityId: project._id,
    });

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

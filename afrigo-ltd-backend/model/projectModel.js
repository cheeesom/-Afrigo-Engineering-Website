import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Project description is required"],
      trim: true,
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: [true, "Project category is required"],
      enum: [
        "Solar Installation",
        "Electrical Installation",
        "POP/Finishing",
        "Fire Alarm Installation",
        "CCTV Installation",
        "Intercom Installation",
        "Site Management/Supervision",
        "Speaker Installation",
        "Building",
        "Others",
      ],
    },

    images: [
      {
        url: {
          type: String,
          required: true,
        },

        public_id: {
          type: String,
          required: true,
        },
      },
    ],

    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

const Project = mongoose.model("Project", projectSchema);

export default Project;

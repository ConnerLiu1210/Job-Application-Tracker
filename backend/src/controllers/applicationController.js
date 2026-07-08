const prisma = require("../utils/prisma");

const createApplication = async (req, res) => {
  try {
    const { company, position, location, status, jobUrl, deadline, notes } =
      req.body;

    if (!company || !position) {
      return res
        .status(400)
        .json({ message: "Company and position are required" });
    }

    const application = await prisma.jobApplication.create({
      data: {
        company,
        position,
        location,
        status: status || "Applied",
        jobUrl,
        deadline: deadline ? new Date(deadline) : null,
        notes,
        userId: req.user.id,
      },
    });

    return res.status(201).json({
      message: "Application created successfully",
      application,
    });
  } catch (error) {
    console.error("Create application error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

const getApplications = async (req, res) => {
  try {
    const applications = await prisma.jobApplication.findMany({
      where: {
        userId: req.user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json(applications);
  } catch (error) {
    console.error("Get applications error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

const updateApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const { company, position, location, status, jobUrl, deadline, notes } =
      req.body;

    const existingApplication = await prisma.jobApplication.findFirst({
      where: {
        id: Number(id),
        userId: req.user.id,
      },
    });

    if (!existingApplication) {
      return res.status(404).json({ message: "Application not found" });
    }

    const updatedApplication = await prisma.jobApplication.update({
      where: {
        id: Number(id),
      },
      data: {
        company,
        position,
        location,
        status,
        jobUrl,
        deadline: deadline ? new Date(deadline) : null,
        notes,
      },
    });

    return res.json({
      message: "Application updated successfully",
      application: updatedApplication,
    });
  } catch (error) {
    console.error("Update application error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

const deleteApplication = async (req, res) => {
  try {
    const { id } = req.params;

    const existingApplication = await prisma.jobApplication.findFirst({
      where: {
        id: Number(id),
        userId: req.user.id,
      },
    });

    if (!existingApplication) {
      return res.status(404).json({ message: "Application not found" });
    }

    await prisma.jobApplication.delete({
      where: {
        id: Number(id),
      },
    });

    return res.json({ message: "Application deleted successfully" });
  } catch (error) {
    console.error("Delete application error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  createApplication,
  getApplications,
  updateApplication,
  deleteApplication,
};

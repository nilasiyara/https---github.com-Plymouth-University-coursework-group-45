import Faq from "../model/Faq.model.js";

export const createFaq = async (req, res) => {
  try {
    const { question, answer, isActive } = req.body;

    if (!question) {
      return res.status(400).json({ message: "Question is required" });
    }

    const faq = await Faq.create({
      question,
      answer,
      isActive: isActive !== undefined ? isActive : true,
    });

    res.status(201).json({ success: true, faq });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllFaqs = async (req, res) => {
  try {
    const filter = {};

    if (req.query.unanswered === "true") {
      filter.$or = [{ answer: { $exists: false } }, { answer: "" }];
    }

    if (req.query.active === "true") {
      filter.isActive = true;
    }

    const faqs = await Faq.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json({ success: true, count: faqs.length, faqs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getFaqById = async (req, res) => {
  try {
    const faq = await Faq.findById(req.params.id);

    if (!faq) {
      return res.status(404).json({ message: "FAQ not found" });
    }

    res.json({ success: true, faq });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateFaq = async (req, res) => {
  try {
    const faq = await Faq.findById(req.params.id);

    if (!faq) {
      return res.status(404).json({ message: "FAQ not found" });
    }

    const { question, answer, isActive } = req.body;

    faq.question = question || faq.question;
    faq.answer = answer || faq.answer;
    faq.isActive = isActive !== undefined ? isActive : faq.isActive;

    await faq.save();

    res.json({ success: true, faq });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteFaq = async (req, res) => {
  try {
    const faq = await Faq.findByIdAndDelete(req.params.id);

    if (!faq) {
      return res.status(404).json({ message: "FAQ not found" });
    }

    res.json({ success: true, message: "FAQ removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createUserQuestion = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({ message: "Question is required" });
    }

    const faq = await Faq.create({
      user: req.user.id,
      question,
      isActive: true,
    });

    res.status(201).json({ success: true, faq });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyFaqs = async (req, res) => {
  try {
    const faqs = await Faq.find({ user: req.user.id }).sort({ createdAt: 1 });
    res.json({ success: true, count: faqs.length, faqs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

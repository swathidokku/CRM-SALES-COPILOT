const { summarizeMeeting } = require("../services/groqService");

const summarizeMeetingAI = async (req, res) => {
  try {

    const { notes } = req.body;

    const summary = await summarizeMeeting(notes);

    res.json({
      success: true,
      summary
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
const { salesChat } = require("../services/groqService");

const salesChatAI = async (req, res) => {
  try {

    const { message, leads } = req.body;

    const reply = await salesChat(
      message,
      leads
    );

    res.json({
      success: true,
      reply
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};

module.exports = {
  summarizeMeetingAI,
  salesChatAI
};
require('dotenv').config();

const express = require("express");
const cors = require("cors");
const { STORIES, buildTurnScript } = require("./stories");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// 1. Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// 2. Story Discovery endpoint (used by Axios)
app.get("/api/stories", (req, res) => {
  if (req.query.mode === "error") {
    return res.status(500).json({ error: "Simulated stories fetch failure" });
  }
  if (req.query.mode === "empty") {
    return res.json({ stories: [] });
  }
  res.json({ stories: STORIES });
});

// 3. Interactive Story SSE Stream endpoint (used by react-native-sse)
// Supports modes: "normal" | "slow" | "duplicate" | "drop" | "error"
app.post("/api/chat/stream", (req, res) => {
  const {
    sessionId,
    storyId = "neo-tokyo",
    turnId = `turn_${Date.now()}`,
    choiceId = null,
    userAction = "",
    mode = "normal",
  } = req.body || {};

  if (!sessionId) {
    return res.status(400).json({ error: "sessionId is required" });
  }

  // Simulated HTTP 500 failure
  if (mode === "error") {
    return res.status(500).json({ error: "Simulated server error (500)" });
  }

  const story = STORIES.find((s) => s.id === storyId) || STORIES[0];
  const script = buildTurnScript(story, choiceId, userAction);

  // Required SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  // Flatten script into a queue of SSE events
  const events = [];
  let seq = 1;

  for (const segment of script.segments) {
    events.push({
      eventId: `${turnId}_evt_${seq++}`,
      sessionId,
      turnId,
      type: "speaker",
      speaker: segment.speaker,
    });

    const words = segment.text.split(" ");
    for (let i = 0; i < words.length; i++) {
      const chunkEvent = {
        eventId: `${turnId}_evt_${seq++}`,
        sessionId,
        turnId,
        type: "chunk",
        speakerId: segment.speaker.id,
        text: i === 0 ? words[i] : ` ${words[i]}`,
      };
      events.push(chunkEvent);

      // Simulate duplicate event delivery every 6th word
      if (mode === "duplicate" && i > 0 && i % 6 === 0) {
        events.push({ ...chunkEvent });
      }
    }
  }

  events.push({
    eventId: `${turnId}_evt_${seq++}`,
    sessionId,
    turnId,
    type: "choices",
    choices: script.choices,
  });

  events.push({
    eventId: `${turnId}_evt_${seq++}`,
    sessionId,
    turnId,
    type: "done",
  });

  const intervalMs = mode === "slow" ? 180 : 45;
  const dropIndex = Math.floor(events.length / 2);
  let index = 0;
  let closed = false;

  const timer = setInterval(() => {
    if (closed) {
      clearInterval(timer);
      return;
    }

    // Simulate abrupt mid-stream connection drop
    if (mode === "drop" && index === dropIndex) {
      clearInterval(timer);
      res.destroy();
      return;
    }

    if (index >= events.length) {
      clearInterval(timer);
      res.end();
      return;
    }

    const payload = events[index++];
    res.write(`id: ${payload.eventId}\n`);
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  }, intervalMs);

  // Clean up timer if client aborts (Stop button, session switch, or app background)
  res.on("close", () => {
    if (!res.writableEnded) {
      closed = true;
      clearInterval(timer);
    }
  });
});

// 4. Optional helper to test the 500-message FlatList performance requirement
app.get("/api/debug/seed-messages", (req, res) => {
  const count = Math.min(Number(req.query.count) || 500, 1000);
  const story = STORIES[0];
  const messages = Array.from({ length: count }, (_, i) => {
    const speaker = story.characters[i % story.characters.length];
    return {
      id: `seed_msg_${i + 1}`,
      speakerId: speaker.id,
      speakerName: speaker.name,
      speakerAvatar: speaker.avatar,
      text: `Message #${i + 1}: Performance stress-test line for smooth FlatList scrolling and memory stability.`,
      createdAt: Date.now() - (count - i) * 1000,
    };
  });
  res.json({ messages });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Convico Mock SSE Server running on http://0.0.0.0:${PORT}`);
});

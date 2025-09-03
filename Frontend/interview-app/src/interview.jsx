import React, { useState, useEffect } from "react";
import axios from "axios";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";

// A simple hook to handle the API communication and state
const useInterview = () => {
  const [conversation, setConversation] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [backendResponse, setBackendResponse] = useState("");

  useEffect(() => {
    // This effect runs whenever a new backendResponse is available
    if (backendResponse) {
      const speech = new SpeechSynthesisUtterance(backendResponse);
      speechSynthesis.speak(speech);
      setBackendResponse(""); // Clear the response after speaking
    }
  }, [backendResponse]);

  const sendMessage = async (message) => {
    setIsProcessing(true);
    setConversation((prev) => [...prev, { from: "user", text: message }]);
    try {
      // Replace with your actual FastAPI endpoint
      const response = await axios.post("http://localhost:8000/interview", {
        user_message: message,
      });
      const aiResponse = response.data.ai_message;
      setConversation((prev) => [...prev, { from: "ai", text: aiResponse }]);
      setBackendResponse(aiResponse); // Trigger the TTS effect
    } catch (error) {
      console.error("Error communicating with backend:", error);
      const errorMessage =
        "Sorry, something went wrong. Can you please repeat?";
      setConversation((prev) => [...prev, { from: "ai", text: errorMessage }]);
      setBackendResponse(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  return { conversation, isProcessing, sendMessage };
};

const InterviewComponent = () => {
  const { conversation, isProcessing, sendMessage } = useInterview();
  const { transcript, listening, resetTranscript } = useSpeechRecognition();

  const handleStartListening = () => {
    SpeechRecognition.startListening({ continuous: true });
  };

  const handleStopListening = () => {
    SpeechRecognition.stopListening();
    if (transcript) {
      sendMessage(transcript);
      resetTranscript();
    }
  };

  return (
    <div className="interview-container">
      <h1>AI Interviewer</h1>
      <div className="chat-window">
        {conversation.map((entry, index) => (
          <div key={index} className={`message ${entry.from}`}>
            <strong>{entry.from === "user" ? "You:" : "AI:"}</strong>{" "}
            {entry.text}
          </div>
        ))}
      </div>
      <div className="controls">
        <button onClick={handleStartListening} disabled={listening}>
          {listening ? "Listening..." : "Start Interview"}
        </button>
        <button
          onClick={handleStopListening}
          disabled={!listening || isProcessing}
        >
          Send Answer
        </button>
      </div>
    </div>
  );
};

export default InterviewComponent;

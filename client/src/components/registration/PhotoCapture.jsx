import React, { useRef } from "react";
import Webcam from "react-webcam";
import { Camera, RotateCcw } from "lucide-react";

export default function PhotoCapture({ onNext }) {
  const webcamRef = useRef(null);
  const [photo, setPhoto] = React.useState(null);

  const capture = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    setPhoto(imageSrc);
  };

  const retake = () => {
    setPhoto(null);
  };

  const handleNext = () => {
    if (photo) {
      // Store the photo in session/local storage or pass it to parent
      sessionStorage.setItem("capturedPhoto", photo);
      onNext();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {!photo ? (
        <>
          <div
            style={{
              borderRadius: 12,
              overflow: "hidden",
              backgroundColor: "#000",
              aspectRatio: "4/3",
            }}
          >
            <Webcam
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              style={{ width: "100%", height: "100%" }}
            />
          </div>
          <button
            onClick={capture}
            style={{
              padding: "12px 20px",
              backgroundColor: "#6a994e",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              fontSize: 16,
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <Camera size={20} /> Capture Photo
          </button>
        </>
      ) : (
        <>
          <img
            src={photo}
            alt="Captured"
            style={{
              borderRadius: 12,
              width: "100%",
              aspectRatio: "4/3",
              objectFit: "cover",
            }}
          />
          <div style={{ display: "flex", gap: 12 }}>
            <button
              onClick={retake}
              style={{
                flex: 1,
                padding: "12px 20px",
                backgroundColor: "transparent",
                color: "#6a994e",
                border: "2px solid #6a994e",
                borderRadius: 8,
                fontSize: 16,
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <RotateCcw size={20} /> Retake
            </button>
            <button
              onClick={handleNext}
              style={{
                flex: 1,
                padding: "12px 20px",
                backgroundColor: "#6a994e",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                fontSize: 16,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

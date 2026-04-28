export default function PhotoCapture({ onNext }) {
  return (
    <button onClick={onNext} className="w-full p-4 bg-[#6a994e] rounded-lg">
      {" "}
      [Simulate Photo Capture] Next{" "}
    </button>
  );
}

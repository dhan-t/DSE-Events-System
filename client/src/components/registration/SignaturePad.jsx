export default function SignaturePad({ onSubmit, onBack }) {
  return (
    <div className="space-y-4">
      <div className="h-40 bg-white/10 rounded-lg flex items-center justify-center">
        Signature Canvas Space
      </div>
      <div className="flex gap-2">
        <button
          onClick={onBack}
          className="flex-1 p-2 border border-white/20 rounded"
        >
          Back
        </button>
        <button
          onClick={() => onSubmit({})}
          className="flex-1 p-2 bg-[#a7c957] text-black rounded"
        >
          Submit
        </button>
      </div>
    </div>
  );
}

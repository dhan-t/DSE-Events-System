import React from "react";
import { Check } from "lucide-react";

const StepBar = ({ currentStep, totalSteps = 6, isCompleted = false }) => {
  return (
    <div className="flex items-center justify-between gap-2 mt-8">
      {Array.from({ length: totalSteps }).map((_, index) => {
        const stepNum = index + 1;
        const isActive = stepNum === currentStep;
        const isCompleted_ = stepNum < currentStep || isCompleted;

        return (
          <React.Fragment key={stepNum}>
            <div className="flex flex-col items-center gap-1 flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                  isCompleted_
                    ? "bg-green-500 text-white"
                    : isActive
                      ? "bg-white text-ky-text border-2 border-ky-button-primary"
                      : "bg-gray-400 text-white dark:bg-gray-600"
                }`}
              >
                {isCompleted_ ? <Check size={18} strokeWidth={3} /> : stepNum}
              </div>
            </div>
            {/* Connector line - only between steps */}
            {stepNum < totalSteps && (
              <div
                className={`flex-1 h-1 rounded-full transition-all ${
                  isCompleted_ ? "bg-green-500" : "bg-gray-300 dark:bg-gray-600"
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default StepBar;

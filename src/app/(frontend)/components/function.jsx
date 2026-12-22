// components/function.js

// --- PDF Helper Functions ---
// export const loadJsPDF = async () => {
//   return new Promise((resolve, reject) => {
//     if (typeof window !== "undefined" && window.jspdf) return resolve(window.jspdf);
//     const script = document.createElement('script');
//     script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
//     script.onload = () => window.jspdf ? resolve(window.jspdf) : reject(new Error('jsPDF failed to load'));
//     script.onerror = () => reject(new Error('Failed to load jsPDF script'));
//     document.head.appendChild(script);
//   });
// };

// export const loadAutoTable = async () => {
//   return new Promise((resolve, reject) => {
//     if (typeof window !== "undefined" && window.jspdf?.jsPDF?.API?.autoTable) return resolve();
//     const script = document.createElement('script');
//     script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.31/jspdf.plugin.autotable.min.js';
//     script.onload = () => resolve();
//     script.onerror = () => reject(new Error('Failed to load AutoTable plugin'));
//     document.head.appendChild(script);
//   });
// };



// components/function.js
export const loadJsPDF = async () => {
  if (!window.jspdf) {
    const jsPDFModule = await import("jspdf");
    window.jspdf = jsPDFModule;
  }
};

export const loadAutoTable = async () => {
  if (!window.jspdf?.autoTable) {
    const autoTableModule = await import("jspdf-autotable");
    window.jspdf.autoTable = autoTableModule.default;
  }
};

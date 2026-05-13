import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const useAppStore = create(
  persist(
    (set) => ({
      formData: {},
      predictionResult: null,
      bulkResults: null,
      
      setFormData: (data) => set({ formData: data }),
      setPredictionResult: (result) => set({ predictionResult: result }),
      setBulkResults: (results) => set({ bulkResults: results }),
      
      clearAll: () => set({ formData: {}, predictionResult: null, bulkResults: null }),
    }),
    {
      name: 'nephrosense-store',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);

export default useAppStore;

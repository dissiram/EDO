import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const CVContext = createContext();

export const CVProvider = ({ children }) => {
  const [cv, setCV] = useState(null);

  const fetchCV = async () => {
    const token = localStorage.getItem("token");
    if (!token) return setCV(null);

    try {
      const res = await axios.get("/api/resumes/me", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCV(res.data); // res.data doit être le CV direct
    } catch (e) {
      setCV(null);
    }
  };

  const saveCV = async (data) => {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Utilisateur non authentifié");

    try {
      const method = data._id ? "PUT" : "POST";
      const url = data._id
        ? `/api/resumes/${data._id}`
        : "/api/resumes";

      const res = await axios({
        method,
        url,
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        data
      });

      setCV(res.data); // backend renvoie directement le CV
    } catch (err) {
      throw err;
    }
  };

  useEffect(() => {
    fetchCV();
  }, []);

  return (
    <CVContext.Provider value={{ cv, saveCV, fetchCV }}>
      {children}
    </CVContext.Provider>
  );
};

export const useCV = () => useContext(CVContext);

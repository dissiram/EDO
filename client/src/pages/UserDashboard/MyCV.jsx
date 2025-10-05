import React, { useEffect, useState } from "react";
import axios from "axios";
import CVPreview from "../../components/cv/CvPreview";

const MyCV = () => {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCV = async () => {
      const token = localStorage.getItem("token");
      if (!token) return setLoading(false);

      try {
        const res = await axios.get("http://localhost:5001/api/resumes/me", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setResume(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCV();
  }, []);

  if (loading) return <p>Chargement du CV...</p>;
  if (!resume) return <p>Aucun CV trouvé.</p>;

  return <CVPreview resume={resume} />;
};

export default MyCV;

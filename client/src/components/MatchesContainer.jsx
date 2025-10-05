import { useEffect, useState } from "react";
import axios from "axios";
import Matches from "./Matches";

const MatchesContainer = () => {
  const [resumeId, setResumeId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResume = async () => {
      try {
        const token = localStorage.getItem("token"); // JWT de l'utilisateur
        if (!token) {
          setError("Utilisateur non connecté");
          setLoading(false);
          return;
        }

        const res = await axios.get("http://localhost:5001/api/resumes/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setResumeId(res.data._id);
      } catch (err) {
        console.error(err);
        setError("Impossible de récupérer le CV de l'utilisateur");
      } finally {
        setLoading(false);
      }
    };

    fetchResume();
  }, []);

  if (loading) return <p>Chargement du CV...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;
  if (!resumeId) return <p>CV non trouvé</p>;

  return <Matches resumeId={resumeId} />;
};

export default MatchesContainer;

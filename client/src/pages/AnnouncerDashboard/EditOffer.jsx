import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useOffers } from "../../contexts/OfferContext.jsx";

import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Label } from "../../components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";

export default function EditOffer() {
  const { id } = useParams();
  const { offers, updateOffer } = useOffers();
  const navigate = useNavigate();

  const [offer, setOffer] = useState(offers.find(o => o._id === id) || null);
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    description: "",
    category: "",
    contractType: "",
    location: "",
    salary: "",
    deadline: "",
    skills: "",
    image: null,
    attachments: [],
  });
  const [loading, setLoading] = useState(false);

  // Charger l’offre si elle n’existe pas dans le contexte
  useEffect(() => {
    if (!offer) {
      const fetchOffer = async () => {
        try {
          const res = await fetch(`${import.meta.env.VITE_API_URL}/api/offers/${id}`);
          const data = await res.json();
          setOffer(data);
        } catch (err) {
          console.error(err);
        }
      };
      fetchOffer();
    }
  }, [id, offer]);

  // Pré-remplir le formulaire
  useEffect(() => {
    if (offer) {
      setFormData({
        title: offer.title || "",
        company: offer.company || "",
        description: offer.description || "",
        category: offer.category || "",
        contractType: offer.contractType || "",
        location: offer.location || "",
        salary: offer.salary || "",
        deadline: offer.deadline ? offer.deadline.split("T")[0] : "",
        skills: offer.skills || "",
        image: null,
        attachments: [],
      });
    }
  }, [offer]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      if (name === "image") setFormData(prev => ({ ...prev, image: files[0] }));
      else if (name === "attachments") setFormData(prev => ({ ...prev, attachments: [...files] }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const removeAttachment = (index) => {
    const updated = [...formData.attachments];
    updated.splice(index, 1);
    setFormData(prev => ({ ...prev, attachments: updated }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const data = new FormData();
    Object.keys(formData).forEach(key => {
      if (formData[key]) {
        if (key === "attachments") formData[key].forEach(file => data.append("attachments", file));
        else if (key === "image") data.append("image", formData.image);
        else data.append(key, formData[key]);
      }
    });
    await updateOffer(id, data);
    setLoading(false);
    navigate("/dashboard/announcer/offers");
  };

  if (!offer) return <p className="text-center mt-10">Chargement de l'offre...</p>;

  const stepVariants = { initial: { opacity: 0, x: 50 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -50 } };

  return (
    <div className="flex justify-center p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <Card className="w-full max-w-3xl border-0 rounded-2xl shadow-md bg-white">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">Modifier l'offre</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key="editStep"
                variants={stepVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <InputBlock label="Titre" name="title" value={formData.title} onChange={handleChange} />
                <InputBlock label="Entreprise" name="company" value={formData.company} onChange={handleChange} />
                <TextareaBlock label="Description" name="description" value={formData.description} onChange={handleChange} rows={5} />
                <InputBlock label="Catégorie" name="category" value={formData.category} onChange={handleChange} />
                <SelectBlock label="Type de contrat" name="contractType" value={formData.contractType} onChange={handleChange} options={["CDI","CDD","Stage","Freelance"]} />
                <InputBlock label="Localisation" name="location" value={formData.location} onChange={handleChange} />
                <InputBlock label="Salaire" name="salary" value={formData.salary} onChange={handleChange} />
                <InputBlock label="Compétences" name="skills" value={formData.skills} onChange={handleChange} placeholder="Ex : React, Node.js, MongoDB" />
                <InputBlock label="Date limite" name="deadline" value={formData.deadline} onChange={handleChange} type="date" />

                <FileInputBlock label="Logo / Image" name="image" onChange={handleChange} file={formData.image} />
                <FileInputBlock label="Fichiers joints" name="attachments" onChange={handleChange} files={formData.attachments} multiple />
              </motion.div>
            </AnimatePresence>

            <div className="flex justify-end">
              <Button type="submit" className={`ml-auto bg-green-700 text-white ${loading ? "opacity-70 cursor-not-allowed" : ""}`} disabled={loading}>
                {loading ? "Mise à jour..." : "Mettre à jour l'offre"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

// Composants réutilisables
const InputBlock = ({ label, name, value, onChange, placeholder, type = "text" }) => (
  <div className="bg-gray-50 p-4 rounded-xl shadow-inner">
    <Label htmlFor={name}>{label}</Label>
    <Input id={name} name={name} value={value} onChange={onChange} placeholder={placeholder} type={type} className="mt-1" />
  </div>
);

const TextareaBlock = ({ label, name, value, onChange, rows }) => (
  <div className="bg-gray-50 p-4 rounded-xl shadow-inner">
    <Label htmlFor={name}>{label}</Label>
    <Textarea id={name} name={name} value={value} onChange={onChange} rows={rows} className="mt-1" />
  </div>
);

const SelectBlock = ({ label, name, value, onChange, options }) => (
  <div className="bg-gray-50 p-4 rounded-xl shadow-inner">
    <Label htmlFor={name}>{label}</Label>
    <select id={name} name={name} value={value} onChange={onChange} className="mt-1 w-full border rounded-md p-2">
      <option value="">Sélectionner</option>
      {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
    </select>
  </div>
);

const FileInputBlock = ({ label, name, onChange, file, files, multiple }) => (
  <div className="bg-gray-50 p-4 rounded-xl shadow-inner">
    <Label htmlFor={name}>{label}</Label>
    <Input type="file" id={name} name={name} onChange={onChange} accept={multiple ? ".pdf,.doc,.docx,.png,.jpg" : "image/*"} multiple={multiple} className="mt-1" />
    {file && <img src={URL.createObjectURL(file)} alt="Preview" className="mt-2 h-20 w-20 object-cover rounded-full border" />}
    {files && files.length > 0 && (
      <ul className="mt-2 text-sm list-disc pl-4">
        {files.map((f, idx) => (
          <li key={idx} className="flex justify-between items-center">{f.name}</li>
        ))}
      </ul>
    )}
  </div>
);

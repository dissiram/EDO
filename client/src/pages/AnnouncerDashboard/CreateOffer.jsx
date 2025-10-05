import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useOffers } from "../../contexts/OfferContext";

import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Label } from "../../components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";

export default function CreateOffer() {
  const navigate = useNavigate();
  const { createOffer } = useOffers();

  const [step, setStep] = useState(1);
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

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  // Validation par étape
  const validateStep = () => {
    const newErrors = {};
    if (step === 1) {
      if (!formData.title.trim()) newErrors.title = "Le titre est requis";
      if (!formData.company.trim()) newErrors.company = "L’entreprise est requise";
      if (!formData.description.trim()) newErrors.description = "La description est requise";
    }
    if (step === 2 && formData.deadline) {
      if (new Date(formData.deadline) < new Date()) {
        newErrors.deadline = "La date doit être future";
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Gestion du formulaire
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      if (name === "image") setFormData({ ...formData, image: files[0] });
      else if (name === "attachments") setFormData({ ...formData, attachments: [...files] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const removeAttachment = (index) => {
    const updated = [...formData.attachments];
    updated.splice(index, 1);
    setFormData({ ...formData, attachments: updated });
  };

  const nextStep = () => {
    if (validateStep()) setStep((prev) => prev + 1);
  };

  const prevStep = () => setStep((prev) => prev - 1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep()) return;

    try {
      await createOffer(formData); //  correction ici
      setSubmitted(true);
      setTimeout(() => navigate("/dashboard/announcer/offers"), 2000);
    } catch (err) {
      console.error("Erreur lors de la création de l'offre :", err);
    }
  };

  const stepVariants = {
    initial: { opacity: 0, x: 50 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 },
  };

  return (
    <div className="flex justify-center p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <Card className="w-full max-w-3xl border-0 rounded-2xl shadow-md bg-white">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">
            {submitted ? "Offre publiée 🎉" : "Créer une offre"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {submitted ? (
            <motion.p
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="text-green-600 font-semibold text-center mt-6 text-lg"
            >
              Votre offre a été publiée avec succès ! Redirection...
            </motion.p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <AnimatePresence mode="wait">
                {/* Étape 1 */}
                {step === 1 && (
                  <motion.div
                    key="step1"
                    variants={stepVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                    className="space-y-4"
                  >
                    <InputBlock label="Titre" name="title" value={formData.title} onChange={handleChange} error={errors.title} placeholder="Ex : Développeur React.js" />
                    <InputBlock label="Entreprise" name="company" value={formData.company} onChange={handleChange} error={errors.company} placeholder="Ex : OpenAI" />
                    <TextareaBlock label="Description" name="description" value={formData.description} onChange={handleChange} error={errors.description} rows={5} />
                  </motion.div>
                )}

                {/* Étape 2 */}
                {step === 2 && (
                  <motion.div
                    key="step2"
                    variants={stepVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                    className="space-y-4"
                  >
                    <InputBlock label="Catégorie" name="category" value={formData.category} onChange={handleChange} />
                    <SelectBlock label="Type de contrat" name="contractType" value={formData.contractType} onChange={handleChange} options={["CDI","CDD","Stage","Freelance"]} />
                    <InputBlock label="Localisation" name="location" value={formData.location} onChange={handleChange} />
                    <InputBlock label="Salaire" name="salary" value={formData.salary} onChange={handleChange} />
                    <InputBlock label="Compétences" name="skills" value={formData.skills} onChange={handleChange} placeholder="Ex : React, Node.js, MongoDB" skills={formData.skills} />
                    <InputBlock label="Date limite" name="deadline" value={formData.deadline} onChange={handleChange} type="date" error={errors.deadline} />
                  </motion.div>
                )}

                {/* Étape 3 */}
                {step === 3 && (
                  <motion.div
                    key="step3"
                    variants={stepVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    transition={{ duration: 0.3 }}
                    className="space-y-4"
                  >
                    <FileInputBlock label="Logo / Image" name="image" onChange={handleChange} file={formData.image} />
                    <FileInputBlock label="Fichiers joints" name="attachments" onChange={handleChange} files={formData.attachments} multiple />
                    <SummaryBlock formData={formData} />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Navigation */}
              <div className="flex justify-between">
                {step > 1 && <Button type="button" onClick={prevStep} variant="outline">Précédent</Button>}
                {step < 3 && <Button type="button" onClick={nextStep} className="ml-auto bg-blue-900 text-white">Suivant</Button>}
                {step === 3 && <Button type="submit" className="ml-auto bg-green-700 text-white">Publier l’offre</Button>}
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// Composants réutilisables pour simplifier le code
const InputBlock = ({ label, name, value, onChange, error, placeholder, type = "text", skills }) => (
  <div className="bg-gray-50 p-4 rounded-xl shadow-inner">
    <Label htmlFor={name}>{label}</Label>
    <Input id={name} name={name} value={value} onChange={onChange} placeholder={placeholder} type={type} className={`mt-1 ${error ? "border-red-500" : ""}`} />
    {skills && (
      <div className="flex flex-wrap gap-2 mt-2">
        {skills.split(",").map((skill, i) => <span key={i} className="bg-blue-100 text-blue-800 px-2 py-1 rounded-lg text-sm">{skill.trim()}</span>)}
      </div>
    )}
    {error && <p className="text-red-500 text-sm">{error}</p>}
  </div>
);

const TextareaBlock = ({ label, name, value, onChange, error, rows }) => (
  <div className="bg-gray-50 p-4 rounded-xl shadow-inner">
    <Label htmlFor={name}>{label}</Label>
    <Textarea id={name} name={name} value={value} onChange={onChange} rows={rows} className={`mt-1 ${error ? "border-red-500" : ""}`} />
    {error && <p className="text-red-500 text-sm">{error}</p>}
  </div>
);

const SelectBlock = ({ label, name, value, onChange, options }) => (
  <div className="bg-gray-50 p-4 rounded-xl shadow-inner">
    <Label htmlFor={name}>{label}</Label>
    <select id={name} name={name} value={value} onChange={onChange} className="mt-1 w-full border rounded-md p-2">
      <option value="">Sélectionner</option>
      {options.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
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
          <li key={idx} className="flex justify-between items-center">
            {f.name}
          </li>
        ))}
      </ul>
    )}
  </div>
);

const SummaryBlock = ({ formData }) => (
  <div className="bg-green-50 p-4 rounded-xl border border-green-200">
    <h3 className="font-bold mb-2">Résumé</h3>
    <p><span className="font-semibold">Titre :</span> {formData.title}</p>
    <p><span className="font-semibold">Entreprise :</span> {formData.company}</p>
    <p><span className="font-semibold">Localisation :</span> {formData.location}</p>
    <p><span className="font-semibold">Compétences :</span> {formData.skills}</p>
  </div>
);

import { useState, useEffect } from "react";
import { Download, Mail, Lock, RefreshCw } from "lucide-react";
import { supabase } from "../../lib/supabase"; // Vérifie le chemin vers ton fichier supabase.ts

export default function AdminDashboard() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState("");
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const ADMIN_EMAIL = "luna@lunas.com";
  const ADMIN_PASSWORD = "LunaAdmin2026";

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const { data, error: supabaseError } = await supabase
        .from("reservations")
        .select("*")
        .order("submitted_at", { ascending: false });

      if (supabaseError) throw supabaseError;
      setReservations(data || []);
    } catch (err: any) {
      console.error("Erreur lors du chargement:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (
      email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
      password === ADMIN_PASSWORD
    ) {
      setIsAuthenticated(true);
      localStorage.setItem("luna_admin_authenticated", "true");
    } else {
      setError("Email ou mot de passe incorrect.");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("luna_admin_authenticated");
  };

  useEffect(() => {
    if (localStorage.getItem("luna_admin_authenticated") === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchReservations();
    }
  }, [isAuthenticated]);

  const downloadExcel = async () => {
    if (reservations.length === 0) {
      alert("Aucune réservation à télécharger !");
      return;
    }

    const { utils, writeFile } = await import("xlsx");

    const worksheetData = reservations.map((res: any) => ({
      Nom: res.name,
      Email: res.email,
      Téléphone: res.phone,
      "Date souhaitée": res.preferred_date || "-",
      "Veut payer avance": res.wants_advance ? "Oui" : "Non",
      Message: res.message || "-",
      "Soumise le": new Date(res.submitted_at).toLocaleString("fr-FR"),
    }));

    const ws = utils.json_to_sheet(worksheetData);
    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, "Réservations Luna");

    ws["!cols"] = [30, 30, 20, 18, 18, 50, 25].map((wch) => ({ wch }));

    const fileName = `reservations_luna_${new Date()
      .toISOString()
      .slice(0, 10)}.xlsx`;
    writeFile(wb, fileName);
  };

  const totalReservations = reservations.length;

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-6">
        <div className="bg-white/10 backdrop-blur-xl border border-amber-500/30 rounded-3xl p-12 shadow-2xl max-w-md w-full">
          <h2 className="text-4xl font-bold text-center text-amber-100 mb-10">
            Espace Admin Luna Studio
          </h2>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-3">
              <label className="flex items-center text-amber-200/90 font-medium text-lg">
                <Mail className="w-5 h-5 mr-3" />
                Adresse email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="luna@gmail.com"
                className="w-full px-6 py-4 bg-white/10 border border-amber-500/50 rounded-xl text-white placeholder-gray-400 focus:ring-4 focus:ring-amber-500/50 focus:border-amber-500 outline-none"
              />
            </div>

            <div className="space-y-3">
              <label className="flex items-center text-amber-200/90 font-medium text-lg">
                <Lock className="w-5 h-5 mr-3" />
                Mot de passe
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full px-6 py-4 bg-white/10 border border-amber-500/50 rounded-xl text-white placeholder-gray-400 focus:ring-4 focus:ring-amber-500/50 focus:border-amber-500 outline-none"
              />
            </div>

            {error && (
              <p className="text-red-400 text-center font-medium">{error}</p>
            )}

            <button
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-amber-600 to-orange-600 text-white text-xl font-semibold rounded-xl shadow-lg hover:from-amber-500 hover:to-orange-500 transform hover:scale-105 transition-all duration-300"
            >
              Se connecter
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black py-16 px-6">
      <div className="max-w-6xl mx-auto">
        {" "}
        {/* Augmenté la largeur max pour le tableau */}
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-b from-amber-100 to-amber-500 drop-shadow-2xl">
            Tableau de bord
          </h1>
          <div className="flex gap-4 items-center">
            <button
              onClick={fetchReservations}
              className="p-2 text-amber-400 hover:rotate-180 transition-all duration-500"
            >
              <RefreshCw
                className={`w-6 h-6 ${loading ? "animate-spin" : ""}`}
              />
            </button>
            <button
              onClick={handleLogout}
              className="text-gray-400 hover:text-red-400 underline"
            >
              Déconnexion
            </button>
          </div>
        </div>
        <div className="bg-amber-500/10 border border-amber-500/40 rounded-2xl p-6 mb-10 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-amber-100">
            {loading
              ? "Chargement..."
              : totalReservations === 0
              ? "Aucune réservation dans la base SQL"
              : `${totalReservations} réservation(s) reçue(s) ✨`}
          </h2>
        </div>
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl p-10">
          <div className="text-center mb-12">
            <button
              onClick={downloadExcel}
              disabled={loading || totalReservations === 0}
              className="inline-flex items-center gap-4 px-10 py-6 bg-gradient-to-r from-amber-600 to-orange-600 text-white text-2xl font-bold rounded-xl shadow-2xl hover:from-amber-500 hover:to-orange-500 transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:transform-none"
            >
              <Download className="w-8 h-8" />
              Télécharger l'Excel (Base SQL)
            </button>
          </div>

          <div className="border-t border-white/10 pt-10">
            <h3 className="text-3xl text-amber-200 mb-8 text-center">
              Détail des réservations SQL
            </h3>
            {totalReservations > 0 ? (
              <div className="bg-black/40 p-4 md:p-8 rounded-xl overflow-auto max-h-[500px] border border-amber-500/20">
                <table className="w-full text-left text-amber-100">
                  <thead>
                    <tr className="border-b border-amber-500/30 text-lg">
                      <th className="py-4 px-2">Nom</th>
                      <th className="py-4 px-2">Email</th>
                      <th className="py-4 px-2">Téléphone</th>{" "}
                      {/* Nouvelle colonne */}
                      <th className="py-4 px-2">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {reservations.map((res) => (
                      <tr
                        key={res.id}
                        className="hover:bg-white/5 transition-colors"
                      >
                        <td className="py-4 px-2 font-medium">
                          {res.full_name || res.name} {/* Affichage du nom complet ou du nom */}
                        </td>
                        <td className="py-4 px-2 text-amber-100/70">
                          {res.email}
                        </td>
                        <td className="py-4 px-2 text-amber-400">
                          {res.phone}
                        </td>{" "}
                        {/* Affichage téléphone */}
                        <td className="py-4 px-2">{res.preferred_date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center text-gray-400 text-xl py-12">
                {loading
                  ? "Connexion à Supabase..."
                  : "La base de données est vide."}
              </p>
            )}
          </div>

          <p className="text-center text-gray-500 text-sm mt-10">
            Connectée en tant que :{" "}
            <span className="text-amber-300 font-medium">{ADMIN_EMAIL}</span>
            <br />
            Données récupérées en temps réel depuis Supabase SQL
          </p>
        </div>
      </div>
    </div>
  );
}

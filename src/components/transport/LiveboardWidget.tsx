"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { LiveboardRow, LiveboardResponse } from "@/lib/transport";

export default function LiveboardWidget() {
  const [rows, setRows] = useState<LiveboardRow[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  async function load() {
    try {
      setLoading(true);
      setErr(null);
      
      const data: LiveboardResponse = await (
        await fetch("/api/trains/lln-liveboard", { cache: "no-store" })
      ).json();
      
      setRows(data.trains);
      setLastUpdate(new Date());
    } catch (e: any) {
      setErr(e?.message ?? "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const id = setInterval(load, 30000); // Refresh toutes les 30 secondes
    return () => clearInterval(id);
  }, []);

  if (loading && !rows.length) {
    return (
      <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl border border-green-200 dark:border-green-700 p-6 shadow-lg">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-lg">
            <span className="text-2xl">🚂</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Prochains départs
          </h2>
        </div>
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Chargement des horaires...</p>
        </div>
      </div>
    );
  }

  if (err) {
    return (
      <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 rounded-xl border border-red-200 dark:border-red-700 p-6 shadow-lg">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-red-100 dark:bg-red-900/50 rounded-lg">
            <span className="text-2xl">⚠️</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Prochains départs
          </h2>
        </div>
        <div className="text-center py-8">
          <p className="text-red-600 dark:text-red-400">Erreur: {err}</p>
          <button
            onClick={load}
            className="mt-4 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors duration-200"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  if (!rows.length) {
    return (
      <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl border border-green-200 dark:border-green-700 p-6 shadow-lg">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-lg">
            <span className="text-2xl">🚂</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Prochains départs
          </h2>
        </div>
        <div className="text-center py-8">
          <p className="text-gray-600 dark:text-gray-400">Aucun départ prévu</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl border border-green-200 dark:border-green-700 p-6 shadow-lg"
    >
      {/* En-tête du widget */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-lg">
            <span className="text-2xl">🚂</span>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Prochains départs
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Louvain-la-Neuve
            </p>
          </div>
        </div>
        
        {/* Indicateur de mise à jour */}
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-xs text-gray-600 dark:text-gray-400">
            {lastUpdate ? `Mis à jour à ${lastUpdate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}` : 'En cours...'}
          </span>
        </div>
      </div>

      {/* Liste des trains */}
      <div className="grid gap-3">
        {rows.slice(0, 8).map((train, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white/50 dark:bg-gray-800/50 rounded-xl p-3 shadow border border-gray-200 dark:border-gray-600"
          >
            <div className="flex justify-between items-start mb-2">
              <span className="font-semibold text-lg text-gray-900 dark:text-white">
                {train.depTime}
              </span>
              <span className="text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                Voie {train.platform ?? "?"}
              </span>
            </div>
            
            <div className="text-sm text-gray-700 dark:text-gray-300 mb-2">
              {train.direction ?? "Direction non spécifiée"} 
              {train.vehicle && (
                <span className="text-gray-500 dark:text-gray-400 ml-2">
                  ({train.vehicle})
                </span>
              )}
            </div>
            
            {/* Statut du train */}
            {train.canceled ? (
              <div className="text-red-600 dark:text-red-400 text-sm font-medium bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded">
                ❌ Annulé
              </div>
            ) : train.delayMin > 0 ? (
              <div className="text-amber-600 dark:text-amber-400 text-sm font-medium bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded">
                ⚠️ +{train.delayMin} min de retard
              </div>
            ) : null}
          </motion.div>
        ))}
      </div>

      {/* Bouton de rafraîchissement manuel */}
      <div className="mt-4 text-center">
        <button
          onClick={load}
          disabled={loading}
          className="px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white rounded-lg text-sm font-medium transition-colors duration-200"
        >
          {loading ? 'Actualisation...' : 'Actualiser'}
        </button>
      </div>
    </motion.div>
  );
}

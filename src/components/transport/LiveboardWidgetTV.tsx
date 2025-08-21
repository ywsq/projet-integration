"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { LiveboardRow, LiveboardResponse } from "@/lib/transport";

export default function LiveboardWidgetTV() {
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
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, []);

  if (loading && !rows.length) {
    return (
      <div className="w-full min-h-[320px] flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl border border-green-200 dark:border-green-700 p-6 md:p-8 overflow-x-hidden">
        <div className="text-center">
          <div className="text-5xl md:text-6xl mb-4 md:mb-6">🚂</div>
          <h2 className="text-2xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3 md:mb-4">
            Prochains départs
          </h2>
          <div className="animate-spin rounded-full h-10 w-10 md:h-12 md:w-12 border-b-4 border-green-600 mx-auto mb-3 md:mb-4" />
          <p className="text-base md:text-xl text-gray-600 dark:text-gray-400">Chargement des horaires…</p>
        </div>
      </div>
    );
  }

  if (err) {
    return (
      <div className="w-full min-h-[320px] flex items-center justify-center bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 rounded-xl border border-red-200 dark:border-red-700 p-6 md:p-8 overflow-x-hidden">
        <div className="text-center">
          <div className="text-5xl md:text-6xl mb-4 md:mb-6">⚠️</div>
          <h2 className="text-2xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3 md:mb-4">
            Prochains départs
          </h2>
          <p className="text-base md:text-xl text-red-600 dark:text-red-400 mb-4 md:mb-6">Erreur: {err}</p>
          <button
            onClick={load}
            className="px-5 md:px-6 py-2.5 md:py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg text-base md:text-lg font-medium transition-colors"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  if (!rows.length) {
    return (
      <div className="w-full min-h-[320px] flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl border border-green-200 dark:border-green-700 p-6 md:p-8 overflow-x-hidden">
        <div className="text-center">
          <div className="text-5xl md:text-6xl mb-4 md:mb-6">🚂</div>
          <h2 className="text-2xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3 md:mb-4">
            Prochains départs
          </h2>
          <p className="text-base md:text-xl text-gray-600 dark:text-gray-400">Aucun départ prévu</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl border border-green-200 dark:border-green-700 p-4 md:p-8 overflow-x-hidden"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:gap-6 sm:flex-row sm:items-center sm:justify-between mb-6 md:mb-8">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="p-2 md:p-3 bg-green-100 dark:bg-green-900/50 rounded-xl">
              <span className="text-4xl md:text-5xl">🚂</span>
            </div>
            <div className="min-w-0">
              <h2 className="text-2xl md:text-4xl font-bold text-gray-900 dark:text-white leading-tight">
                Prochains départs
              </h2>
              <p className="text-base md:text-xl text-gray-600 dark:text-gray-400">Louvain-la-Neuve</p>
            </div>
          </div>

          {/* Indicateur MAJ */}
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm md:text-lg text-gray-600 dark:text-gray-400">
              {lastUpdate
                ? `Mis à jour à ${lastUpdate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
                : "En cours…"}
            </span>
          </div>
        </div>

        {/* Liste */}
        <div className="grid gap-3 md:gap-4">
          {rows.slice(0, 6).map((train, i) => (
            <motion.div
              key={`${train.vehicle ?? i}-${train.depTime}-${i}`}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className="bg-white/70 dark:bg-gray-800/70 rounded-xl p-4 md:p-5 shadow-lg border border-gray-200 dark:border-gray-600"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 md:gap-4 mb-2.5 md:mb-3">
                <span className="font-extrabold text-2xl md:text-3xl text-gray-900 dark:text-white">
                  {train.depTime}
                </span>
                <span className="text-sm md:text-lg text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 px-2.5 md:px-3 py-1.5 md:py-2 rounded-lg">
                  Voie {train.platform ?? "?"}
                </span>
              </div>

              <div className="text-base md:text-xl text-gray-700 dark:text-gray-300 mb-3 md:mb-4">
                {train.direction ?? "Direction non spécifiée"}
                {train.vehicle && (
                  <span className="text-gray-500 dark:text-gray-400 ml-2 md:ml-3">
                    ({train.vehicle})
                  </span>
                )}
              </div>

              {/* Statut */}
              {train.canceled ? (
                <div className="text-red-600 dark:text-red-400 text-sm md:text-lg font-medium bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">
                  ❌ Annulé
                </div>
              ) : train.delayMin > 0 ? (
                <div className="text-amber-600 dark:text-amber-400 text-sm md:text-lg font-medium bg-amber-50 dark:bg-amber-900/20 px-3 py-2 rounded-lg">
                  ⚠️ +{train.delayMin} min de retard
                </div>
              ) : (
                <div className="text-green-600 dark:text-green-400 text-sm md:text-lg font-medium bg-green-50 dark:bg-green-900/20 px-3 py-2 rounded-lg">
                  ✅ À l&apos;heure
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Footer info + bouton */}
        <div className="mt-4 md:mt-6 text-center">
          <p className="text-sm md:text-lg text-gray-600 dark:text-gray-400">
            Affichage de {Math.min(rows.length, 6)} trains sur {rows.length} disponibles
          </p>
        </div>

        <div className="mt-4 md:mt-6 text-center">
          <button
            onClick={load}
            disabled={loading}
            className="px-5 md:px-6 py-2.5 md:py-3 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white rounded-lg text-base md:text-lg font-medium transition-colors"
          >
            {loading ? "Actualisation…" : "Actualiser"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

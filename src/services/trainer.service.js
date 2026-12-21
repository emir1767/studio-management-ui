// Eğitmen listesini ve eğitmen ücreti işlemlerini API’ye bağlar.
import { request } from '../api.js';

export function getTrainers(options) {
  return request('/api/trainers/getTrainers', options);
}

export function getTrainerFee(trainerId, options) {
  return request(`/api/trainers/getTrainerFee/${trainerId}`, options);
}

// API'de toplu ücret adresi yok; her eğitmenin ücreti ayrı istenip listeye eklenir.
export async function getTrainersWithFees(options) {
  const trainers = await getTrainers(options);
  return Promise.all(
    trainers.map(async (trainer) => ({
      ...trainer,
      hourlyFee: (await getTrainerFee(trainer.id, options)).hourlyFee,
    })),
  );
}

export function updateTrainerFee(trainerId, hourlyFee) {
  return request(`/api/trainers/updateTrainerFee/${trainerId}`, {
    method: 'PUT',
    body: { hourlyFee: Number(hourlyFee) },
  });
}

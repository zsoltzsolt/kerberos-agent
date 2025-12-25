import axios from 'axios';

const SEARCH_API_URL = 'http://0.0.0.0:8000';

export default function getStrategies(onSuccess, onError) {
  axios
    .get(`${SEARCH_API_URL}/strategies`)
    .then((res) => {
      if (res.status !== 200) {
        throw new Error(res.data);
      }
      return res.data;
    })
    .then((data) => {
      if (onSuccess) {
        onSuccess(data);
      }
    })
    .catch((error) => {
      if (onError) {
        onError(error);
      }
    });
}

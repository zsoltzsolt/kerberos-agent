import axios from 'axios';

const SEARCH_API_URL = 'http://192.168.1.129:8000';

export default function doImageSearch(file, topK = 10, onSuccess, onError) {
  const formData = new FormData();
  formData.append('file', file);

  axios
    .post(`${SEARCH_API_URL}/search/image?top_k=${topK}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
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

import axios from "axios";
import { API_URL } from "@/lib/site";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const loginApi = async (credentials: any) => {
   try {
      const response = await axios.post(
         `${API_URL}/signin`,
         credentials
      );

      return response.data;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
   } catch (error: any) {
      throw new Error(error?.response?.data?.message || "Login failed");
   }
};

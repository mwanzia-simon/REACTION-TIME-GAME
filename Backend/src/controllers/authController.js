export const login = async (req, res) => {
  try {
    
  } catch (error) {
    res.status(500).json({ success: false, message: "Internal Server Error!" });
    console.log(`Error during login: ${error}`);
  }
};


export const signup = async (req, res) => {
  try {

  } catch (error) {
    res.status(500).json({ success: false, message: "Internal Server Error!" });
    console.log(`Error during signup: ${error}`);
  }
};

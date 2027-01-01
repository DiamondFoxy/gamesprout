using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.SceneManagement;

public class Pause : MonoBehaviour
{
    public GameObject message;

    void Update()
    {
        if (Keyboard.current.pKey.wasPressedThisFrame) Stop(!message.activeSelf);

        if (message.activeSelf && Keyboard.current.rKey.wasPressedThisFrame)
        {
            Stop(false);
            SceneManager.LoadScene(0);
        }
    }

    void Stop(bool stop)
    {
        message.SetActive(stop);
        Time.timeScale = stop ? 0 : 1;
    }
}

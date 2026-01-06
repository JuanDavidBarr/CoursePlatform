using CoursePlatform.Application.DTOs;
using CoursePlatform.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CoursePlatform.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class LessonsController : ControllerBase
{
    private readonly ILessonService _lessonService;
    private readonly ILessonRepository _lessonRepository;

    public LessonsController(
        ILessonService lessonService,
        ILessonRepository lessonRepository)
    {
        _lessonService = lessonService;
        _lessonRepository = lessonRepository;
    }

    // GET: api/lessons
    [HttpGet]
    public async Task<ActionResult<IEnumerable<LessonDto>>> GetAllLessons()
    {
        var lessons = await _lessonRepository.GetAllAsync();

        var lessonDtos = lessons.Select(l => new LessonDto
        {
            Id = l.Id,
            CourseId = l.CourseId,
            Title = l.Title,
            Order = l.Order,
            CreatedAt = l.CreatedAt,
            UpdatedAt = l.UpdatedAt
        });

        return Ok(lessonDtos);
    }

    // GET: api/lessons/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<LessonDto>> GetLessonById(Guid id)
    {
        var lesson = await _lessonRepository.GetByIdAsync(id);

        if (lesson == null)
        {
            return NotFound(new { message = "Lección no encontrada" });
        }

        var lessonDto = new LessonDto
        {
            Id = lesson.Id,
            CourseId = lesson.CourseId,
            Title = lesson.Title,
            Order = lesson.Order,
            CreatedAt = lesson.CreatedAt,
            UpdatedAt = lesson.UpdatedAt
        };

        return Ok(lessonDto);
    }

    // GET: api/lessons/course/{courseId}
    [HttpGet("course/{courseId}")]
    public async Task<ActionResult<IEnumerable<LessonDto>>> GetLessonsByCourseId(Guid courseId)
    {
        var lessons = await _lessonRepository.GetLessonsByCourseIdAsync(courseId);

        var lessonDtos = lessons.Select(l => new LessonDto
        {
            Id = l.Id,
            CourseId = l.CourseId,
            Title = l.Title,
            Order = l.Order,
            CreatedAt = l.CreatedAt,
            UpdatedAt = l.UpdatedAt
        });

        return Ok(lessonDtos);
    }

    // POST: api/lessons
    [HttpPost]
    public async Task<ActionResult<LessonDto>> CreateLesson([FromBody] CreateLessonDto createLessonDto)
    {
        try
        {
            var lessonDto = await _lessonService.CreateLessonAsync(createLessonDto);
            return CreatedAtAction(nameof(GetLessonById), new { id = lessonDto.Id }, lessonDto);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // PUT: api/lessons/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateLesson(Guid id, [FromBody] UpdateLessonDto updateLessonDto)
    {
        try
        {
            await _lessonService.UpdateLessonAsync(id, updateLessonDto);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // POST: api/lessons/reorder (NUEVO)
    [HttpPost("reorder")]
    public async Task<IActionResult> ReorderLessons([FromBody] ReorderLessonsRequestDto request)
    {
        try
        {
            await _lessonService.ReorderLessonsAsync(request.CourseId, request.Lessons);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // DELETE: api/lessons/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteLesson(Guid id)
    {
        try
        {
            await _lessonService.DeleteLessonAsync(id);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }
}

// DTO para el endpoint de reordenamiento
public class ReorderLessonsRequestDto
{
    public Guid CourseId { get; set; }
    public List<ReorderLessonDto> Lessons { get; set; } = new();
}